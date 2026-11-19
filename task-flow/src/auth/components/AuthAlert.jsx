import { forwardRef } from 'react';
import Alert from '@mui/material/Alert';

/**
 * Top-of-form error summary. `role="alert"` makes it announced by screen
 * readers, and `tabIndex={-1}` lets the form move focus to it on submit.
 */
const AuthAlert = forwardRef(function AuthAlert({ message }, ref) {
  if (!message) return null;

  return (
    <Alert
      ref={ref}
      severity="error"
      role="alert"
      tabIndex={-1}
      sx={{ mb: 2 }}
    >
      {message}
    </Alert>
  );
});

export default AuthAlert;
