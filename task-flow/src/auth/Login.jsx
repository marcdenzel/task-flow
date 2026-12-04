import { useRef, useState } from 'react';

import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router';

// material ui components
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import AuthAlert from './components/AuthAlert.jsx';
import PasswordField from './components/PasswordField.jsx';
import AuthLayout from './AuthLayout.jsx';

// auth
import { useAuth } from "./AuthContext.js" 



const emptyValues = { identifier: '', password: '', remember: false };

function validate(values) {
  const errors = {};
  if (!values.identifier.trim()) errors.identifier = 'Enter your username or email.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

function Login() {
  
  const {login, status }  = useAuth();
  
  const location = useLocation();
  const navigate = useNavigate();


  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const summaryRef = useRef(null);


    if(status === 'authenticated'){
        return  <Navigate to="/" replace/>
    }


  const update = (field) => (e) => {
    const next = field === 'remember' ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [field]: next }));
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

      const  { data } = await userApi.login({
         username: values.identifier.trim(),
         password:  values.password
      })
      // Return the user to the page they originally wanted.
      const from = location.state?.from?.pathname || '/';
      navigate(from, {replace: true});
      
    } catch (err) {
      const message = err?.response?.data?.message || 'Unable to sign in. Please try again.';
      setFormError(message);
      summaryRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: 24, sm: 28 } }}>
        Welcome back
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Sign in to your Task Flow account.
      </Typography>

      <AuthAlert ref={summaryRef} message={formError} />

      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          id="login-identifier"
          name="identifier"
          label="Username or email"
          autoComplete="username"
          inputMode="email"
          required
          fullWidth
          autoFocus
          value={values.identifier}
          onChange={update('identifier')}
          onBlur={handleBlur('identifier')}
          error={Boolean(errors.identifier)}
          helperText={errors.identifier}
        />

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          required
          value={values.password}
          onChange={update('password')}
          onBlur={handleBlur('password')}
          error={Boolean(errors.password)}
          helperText={errors.password}
        />

        <FormControlLabel
          control={
            <Checkbox
              name="remember"
              checked={values.remember}
              onChange={update('remember')}
              color="primary"
            />
          }
          label="Remember me"
        />

        <Button type="submit" variant="contained" fullWidth disabled={loading} sx={{ py: 1.25 }}>
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Sign in'}
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
        Don&rsquo;t have an account?{' '}
        <Link component={RouterLink} to="/register" fontWeight={600}>
          Create one
        </Link>
      </Typography>
    </AuthLayout>
  );
}

export default Login;
