#!/usr/bin/env python
"""Test authentication functions"""

import sys
sys.path.insert(0, '.')

from app.services.auth import get_password_hash, verify_password

# Test password hashing
password = "test123"
print(f"Original password: {password}")

# Hash the password
hashed = get_password_hash(password)
print(f"Hashed password: {hashed}")

# Verify the password
result = verify_password(password, hashed)
print(f"Verification result: {result}")

# Test with wrong password
wrong_result = verify_password("wrong_password", hashed)
print(f"Wrong password verification: {wrong_result}")
