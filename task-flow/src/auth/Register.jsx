import { useRef, useState } from 'react';
import { Link as RouterLink, Navigate , useNavigate} from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import AuthAlert from './components/AuthAlert.jsx';
import PasswordField from './components/PasswordField.jsx';
import AuthLayout from './AuthLayout.jsx';
import { userApi } from '../services/authApi.js';
import { isAuthenticated } from './authStatus.js';

const emptyValues = {
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};

  if (!values.username.trim()) errors.username = 'Username is required.';
  else if (values.username.trim().length < 4) errors.username = 'Username must be at least 4 characters.';

  if (!values.email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.';

  if (!values.password) errors.password = 'Password is required.';
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters.';

  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.';

  return errors;
}

function Register() {
  
  const { register , status  } = useAuth();
  const navigate  = useNavigate();

  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const summaryRef = useRef(null);

  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  const update = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setFormError('');
  };

  const handleBlur = (field) => () => {
    setErrors((prev) => ({ ...prev, [field]: validate(values)[field] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError('Please fill in the highlighted fields.');
      summaryRef.current?.focus();
      return;
    }

    setLoading(true);
    setFormError('');

    try {
      const { data } = await userApi.register({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      navigate('/', { replace: true });

    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to create your account. Please try again.';
      setFormError(message);
      summaryRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: 24, sm: 28 } }}>
        Create your account
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Start planning your work in minutes.
      </Typography>

      <AuthAlert ref={summaryRef} message={formError} />

      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          id="register-username"
          name="username"
          label="Username"
          autoComplete="username"
          required
          fullWidth
          autoFocus
          value={values.username}
          onChange={update('username')}
          onBlur={handleBlur('username')}
          error={Boolean(errors.username)}
          helperText={errors.username}
          inputProps={{ minLength: 4 }}
        />

        <TextField
          id="register-email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          fullWidth
          value={values.email}
          onChange={update('email')}
          onBlur={handleBlur('email')}
          error={Boolean(errors.email)}
          helperText={errors.email}
        />

        <PasswordField
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          required
          value={values.password}
          onChange={update('password')}
          onBlur={handleBlur('password')}
          error={Boolean(errors.password)}
          helperText={errors.password || 'At least 8 characters.'}
        />

        <PasswordField
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          required
          value={values.confirmPassword}
          onChange={update('confirmPassword')}
          onBlur={handleBlur('confirmPassword')}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword}
        />

        <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ py: 1.25 }}>
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Create account'}
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" fontWeight={600}>
          Sign in
        </Link>
      </Typography>
    </AuthLayout>
  );
}

export default Register;
