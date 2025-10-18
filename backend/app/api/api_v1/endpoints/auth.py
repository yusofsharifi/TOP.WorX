from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.api import deps
from app.core.config import settings
from app.services import auth
from app.schemas.token import Token
from app.models.user import User
from app.schemas.security import PasswordReset, PasswordResetRequest
from app.utils.email import send_password_reset_email
import logging
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

def validate_password(password: str) -> bool:
    """
    Validate password strength.
    Must be at least 8 characters long and contain:
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    - At least one special character
    """
    if len(password) < 8:
        return False
    if not re.search(r"[A-Z]", password):
        return False
    if not re.search(r"[a-z]", password):
        return False
    if not re.search(r"\d", password):
        return False
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return False
    return True

@router.post("/login", response_model=Token)
def login(
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests.
    """
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "name": user.full_name or user.username,
            "email": user.email,
            "role": user.role
        }
    }

@router.get("/me")
def read_users_me(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get current user information.
    """
    return {
        "id": str(current_user.id),
        "name": current_user.full_name or current_user.username,
        "email": current_user.email,
        "role": current_user.role
    }

@router.post("/logout")
def logout(
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Logout current user.
    """
    return {"message": "Successfully logged out"}

@router.post("/password-reset-request")
async def request_password_reset(
    request: PasswordResetRequest,
    db: Session = Depends(deps.get_db)
) -> Any:
    """
    Request a password reset token.
    The token will be sent to the user's email if the email exists in the system.
    """
    try:
        user = db.query(User).filter(User.email == request.email).first()
        if user and user.is_active:
            reset_token = auth.create_password_reset_token(user.email)
            await send_password_reset_email(
                email_to=user.email,
                username=user.username or user.full_name or "User",
                reset_token=reset_token
            )
            logger.info(f"Password reset requested for user: {user.email}")
        else:
            logger.warning(f"Password reset attempted for non-existent email: {request.email}")
    except Exception as e:
        logger.error(f"Error in password reset request: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while processing your request"
        )
    
    return {"message": "If the email exists in our system, a password reset link has been sent."}

@router.post("/reset-password")
def reset_password(
    reset_data: PasswordReset,
    db: Session = Depends(deps.get_db)
) -> Any:
    """
    Reset password using the token received in email.
    """
    try:
        # Validate new password
        if not validate_password(reset_data.new_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password must be at least 8 characters long and contain uppercase, lowercase, number and special character"
            )
        
        email = auth.verify_password_reset_token(reset_data.token)
        if not email:
            logger.warning(f"Invalid password reset token attempt")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired reset token"
            )
        
        user = db.query(User).filter(User.email == email).first()
        if not user:
            logger.error(f"User not found for valid reset token: {email}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        if not user.is_active:
            logger.warning(f"Password reset attempted for inactive user: {email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Inactive user"
            )
        
        # Update password
        hashed_password = auth.get_password_hash(reset_data.new_password)
        user.hashed_password = hashed_password
        db.commit()
        
        logger.info(f"Password successfully reset for user: {email}")
        return {"message": "Password has been reset successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in password reset: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while resetting the password"
        ) 