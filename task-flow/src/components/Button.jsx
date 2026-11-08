import { Button } from "@mui/material";

function MuiButton({ children, onClick, type = "button", name }) {
  return (
    <Button
      type={type}
      onClick={onClick}
      name={name}
      sx={
        (theme) => ({
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2.5,
          py: 1,
          fontSize: "sm",
          fontWeight: 500,
          color: "white",
          bgcolor: theme.palette.custom.main || "#aa3bff",
          border: "1px solid transparent",
          borderRadius: "md",
          boxShadow: "sm",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            bgcolor: theme.palette.custom.dark || "#9b33e6",
            cursor: "pointer",
          },
          "&:focus-visible": {
            outline: "none",
            boxShadow: `0 0 0 2px ${theme.palette.custom.main || "#aa3bff"}`,
          },
          "&:disabled": {
            opacity: 0.5,
            cursor: "not-allowed",
          },
        })
      }
    >
      {children}
    </Button>
  );
}

export default MuiButton;