import React, { useState } from 'react';
import './App.css';

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const COMMON_PASSWORDS = [
  'Password1@', 'Admin1@', 'Welcome1@', 'Qwerty1@', 'Letmein1@',
  'Abc@1234', 'Pass@123', 'Hello@123', 'Test@1234', 'User@1234',
  'Login@1', 'Master@1', 'Dragon@1', 'Monkey@1', 'Shadow@1'
];

const KEYBOARD_ROWS = [
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
  'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'
];

const ALLOWED_SPECIAL_CHARS = /[!@#$%^&*()\-_=+\[\]{};:'",.<>?/\\|]/;
const ALLOWED_SPECIAL_CHARS_ONLY = /^[!@#$%^&*()\-_=+\[\]{};:'",.<>?/\\|]+$/;

// ─── EMAIL VALIDATION ─────────────────────────────────────────────────────────

function validateEmail(email) {
  // 1. No spaces allowed
  if (/\s/.test(email)) return "Email must not contain spaces.";

  // 2. Must have exactly one @
  const atCount = (email.match(/@/g) || []).length;
  if (atCount === 0) return "Email must contain '@'.";
  if (atCount > 1) return "Email must contain only one '@'.";

  const [localPart, domainPart] = email.split('@');

  // 3. Local part checks
  if (!localPart || localPart.length === 0)
    return "Email must have characters before '@'.";
  if (localPart.length > 64)
    return "Email local part (before @) must not exceed 64 characters.";

  // 4. Local part must not start or end with a dot or special char (except allowed)
  if (/^[.\-_+]/.test(localPart))
    return "Email local part must not start with '.', '-', '_', or '+'.";
  if (/[.\-_+]$/.test(localPart))
    return "Email local part must not end with '.', '-', '_', or '+'.";

  // 5. Local part must not have consecutive dots
  if (/\.{2,}/.test(localPart))
    return "Email local part must not have consecutive dots.";

  // 6. Local part must only have valid characters
  if (!/^[a-zA-Z0-9._%+\-]+$/.test(localPart))
    return "Email local part contains invalid characters.";

  // 7. Domain part checks
  if (!domainPart || domainPart.length === 0)
    return "Email must have a domain after '@'.";

  // 8. Domain must not start or end with a dot or hyphen
  if (/^[.\-]/.test(domainPart) || /[.\-]$/.test(domainPart))
    return "Email domain must not start or end with '.' or '-'.";

  // 9. Domain must contain at least one dot
  if (!domainPart.includes('.'))
    return "Email domain must contain a '.' (e.g., gmail.com).";

  // 10. Domain must not have consecutive dots
  if (/\.{2,}/.test(domainPart))
    return "Email domain must not have consecutive dots.";

  // 11. Domain parts must be valid (no @ or spaces etc.)
  if (!/^[a-zA-Z0-9.\-]+$/.test(domainPart))
    return "Email domain contains invalid characters.";

  // 12. Split domain into subdomain/domain and TLD
  const domainSegments = domainPart.split('.');
  const tld = domainSegments[domainSegments.length - 1];

  // 13. TLD must be at least 2 chars and only letters
  if (!/^[a-zA-Z]{2,}$/.test(tld))
    return "Email must have a valid TLD (e.g., .com, .in, .org).";

  // 14. TLD must not exceed 6 chars (covers .museum etc, rejects garbage)
  if (tld.length > 10)
    return "Email TLD (extension) seems invalid.";

  // 15. Domain label (before TLD) must not be empty
  const domainLabel = domainSegments[domainSegments.length - 2];
  if (!domainLabel || domainLabel.length === 0)
    return "Email domain label is missing (e.g., 'gmail' in gmail.com).";

  // 16. No domain label should be purely numeric (e.g., 123.com allowed but 1.2.com not ideal — allow but flag pure IP-like)
  if (domainSegments.every(seg => /^\d+$/.test(seg)))
    return "Email domain must not be a raw IP address format.";

  // 17. Reject clearly fake/disposable patterns
  const blockedDomains = ['mailinator.com', 'trashmail.com', 'tempmail.com', 'guerrillamail.com', 'yopmail.com'];
  if (blockedDomains.some(bd => domainPart.toLowerCase() === bd))
    return "Disposable/temporary email addresses are not allowed.";

  return null; // valid
}

// ─── PASSWORD VALIDATION ──────────────────────────────────────────────────────

function validatePassword(password, email) {
  // 1. Minimum length
  if (password.length < 8)
    return "Password must be at least 8 characters long.";

  // 2. Maximum length
  if (password.length > 64)
    return "Password must not exceed 64 characters.";

  // 3. Must start with capital letter
  if (!/^[A-Z]/.test(password))
    return "Password must start with a capital letter.";

  // 4. Must have at least one lowercase letter
  if (!/[a-z]/.test(password))
    return "Password must contain at least one lowercase letter.";

  // 5. Must have at least one number
  if (!/\d/.test(password))
    return "Password must contain at least one number.";

  // 6. Must have at least one allowed special character
  if (!ALLOWED_SPECIAL_CHARS.test(password))
    return "Password must contain at least one special character (e.g., @, #, $, !).";

  // 7. Must NOT contain tilde ~ or backtick `
  if (/[~`]/.test(password))
    return "Password must not contain '~' or '`' characters.";

  // 8. Must not be ALL special characters
  if (ALLOWED_SPECIAL_CHARS_ONLY.test(password))
    return "Password must not consist entirely of special characters.";

  // 9. Must not be ALL uppercase
  if (/^[A-Z]+$/.test(password))
    return "Password must not be all uppercase letters.";

  // 10. Must not be ALL numbers
  if (/^\d+$/.test(password))
    return "Password must not consist entirely of numbers.";

  // 11. No spaces allowed
  if (/\s/.test(password))
    return "Password must not contain spaces.";

  // 12. Must not have more than 3 consecutive identical characters
  if (/(.)\1{3,}/.test(password))
    return "Password must not have more than 3 consecutive identical characters (e.g., 'aaaa').";

  // 13. Must not have sequential number pattern (4+ in a row)
  const hasSeqNumbers = (str) => {
    for (let i = 0; i < str.length - 3; i++) {
      const a = str.charCodeAt(i), b = str.charCodeAt(i+1),
            c = str.charCodeAt(i+2), d = str.charCodeAt(i+3);
      if (b - a === 1 && c - b === 1 && d - c === 1) return true;
      if (a - b === 1 && b - c === 1 && c - d === 1) return true; // reverse
    }
    return false;
  };
  if (hasSeqNumbers(password))
    return "Password must not contain sequential numbers (e.g., '1234' or '4321').";

  // 14. Must not have sequential letter pattern (4+ in a row)
  const lowerPass = password.toLowerCase();
  const hasSeqLetters = (str) => {
    for (let i = 0; i < str.length - 3; i++) {
      const a = str.charCodeAt(i), b = str.charCodeAt(i+1),
            c = str.charCodeAt(i+2), d = str.charCodeAt(i+3);
      if (/[a-z]/.test(str[i]) && /[a-z]/.test(str[i+1]) && /[a-z]/.test(str[i+2]) && /[a-z]/.test(str[i+3])) {
        if (b - a === 1 && c - b === 1 && d - c === 1) return true;
        if (a - b === 1 && b - c === 1 && c - d === 1) return true;
      }
    }
    return false;
  };
  if (hasSeqLetters(lowerPass))
    return "Password must not contain sequential letters (e.g., 'abcd' or 'wxyz').";

  // 15. Must not be a keyboard row pattern
  for (const row of KEYBOARD_ROWS) {
    for (let i = 0; i <= row.length - 4; i++) {
      if (lowerPass.includes(row.slice(i, i + 4).toLowerCase())) {
        return "Password must not contain keyboard patterns (e.g., 'qwer', 'asdf').";
      }
    }
  }

  // 16. Must not contain the word "password" (case-insensitive)
  if (/password/i.test(password))
    return "Password must not contain the word 'password'.";

  // 17. Must not contain email prefix
  if (email && email.includes('@')) {
    const emailPrefix = email.split('@')[0].toLowerCase();
    if (emailPrefix.length >= 3 && lowerPass.includes(emailPrefix))
      return "Password must not contain your email username.";
  }

  // 18. Must not be a common password
  if (COMMON_PASSWORDS.map(p => p.toLowerCase()).includes(password.toLowerCase()))
    return "Password is too common. Please choose a more unique password.";

  // 19. Must not start with a number or special character (already covered by rule 3, but explicit check)
  if (/^[^A-Za-z]/.test(password))
    return "Password must start with a letter (capital letter required).";

  // 20. Must not end with a special character only (optional strictness)
  // (keeping this off to allow strong passwords like Abc@123!)

  // 21. Must have at least 2 different character types actively mixed
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNum = /\d/.test(password);
  const hasSpecial = ALLOWED_SPECIAL_CHARS.test(password);
  const typeCount = [hasUpper, hasLower, hasNum, hasSpecial].filter(Boolean).length;
  if (typeCount < 3)
    return "Password must contain at least 3 types: uppercase, lowercase, number, special character.";

  return null; // valid
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

function App() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');

  const getPasswordStrength = (password) => {
    if (!password) return '';
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (ALLOWED_SPECIAL_CHARS.test(password)) score++;
    if (password.length >= 16) score++;
    if (score <= 3) return 'Weak';
    if (score <= 5) return 'Moderate';
    return 'Strong';
  };

  const validate = () => {
    let newErrors = {};

    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;

    const passwordError = validatePassword(formData.password, formData.email);
    if (passwordError) newErrors.password = passwordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    // Clear individual field error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }

    // Live password strength
    if (name === 'password') {
      setPasswordStrength(getPasswordStrength(value));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      alert("✅ Form Submitted Successfully!\nEmail: " + formData.email);
    }
  };

  const strengthColor = {
    'Weak': '#dc3545',
    'Moderate': '#fd7e14',
    'Strong': '#28a745'
  };

  return (
    <div className="validation-page">
      <div className="validation-card">
        <h2>Experiment-2: Login Validation</h2>
        <form onSubmit={handleSubmit} noValidate>

          {/* EMAIL FIELD */}
          <div className="input-group">
            <label>Email ID</label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@domain.com"
              className={errors.email ? 'input-error' : formData.email && !errors.email ? 'input-success' : ''}
              autoComplete="off"
            />
            {errors.email && <p className="error-text">⚠ {errors.email}</p>}
            {!errors.email && formData.email && (
              <p className="success-text">✓ Valid email format</p>
            )}
          </div>

          {/* PASSWORD FIELD */}
          <div className="input-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="e.g. Hello@123"
                className={errors.password ? 'input-error' : formData.password && !errors.password ? 'input-success' : ''}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>

            {/* Strength Indicator */}
            {formData.password && (
              <div className="strength-bar-wrap">
                <div
                  className="strength-bar"
                  style={{
                    width: passwordStrength === 'Weak' ? '33%' : passwordStrength === 'Moderate' ? '66%' : '100%',
                    backgroundColor: strengthColor[passwordStrength] || '#ddd'
                  }}
                />
                <span className="strength-label" style={{ color: strengthColor[passwordStrength] }}>
                  {passwordStrength}
                </span>
              </div>
            )}

            {errors.password && <p className="error-text">⚠ {errors.password}</p>}
            {!errors.password && formData.password && (
              <p className="success-text">✓ Password looks good</p>
            )}

            {/* Password Requirements hint */}
            <div className="password-hints">
              <p className={/^[A-Z]/.test(formData.password) ? 'hint-ok' : 'hint-no'}>
                {/^[A-Z]/.test(formData.password) ? '✓' : '✗'} Starts with capital letter
              </p>
              <p className={/[a-z]/.test(formData.password) ? 'hint-ok' : 'hint-no'}>
                {/[a-z]/.test(formData.password) ? '✓' : '✗'} Contains lowercase letter
              </p>
              <p className={/\d/.test(formData.password) ? 'hint-ok' : 'hint-no'}>
                {/\d/.test(formData.password) ? '✓' : '✗'} Contains a number
              </p>
              <p className={ALLOWED_SPECIAL_CHARS.test(formData.password) ? 'hint-ok' : 'hint-no'}>
                {ALLOWED_SPECIAL_CHARS.test(formData.password) ? '✓' : '✗'} Contains a special character
              </p>
              <p className={formData.password.length >= 8 ? 'hint-ok' : 'hint-no'}>
                {formData.password.length >= 8 ? '✓' : '✗'} At least 8 characters
              </p>
            </div>
          </div>

          <button type="submit" className="submit-btn">Login</button>
        </form>
      </div>
    </div>
  );
}

export default App;