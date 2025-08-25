import React from "react";
import { Select, MenuItem } from "@mui/material";

export interface Option {
  id: string;
  label: string;
}

export interface CustomSelectProps {
  value: string;
  options?: Option[];
  onChange: (value: string) => void;
  minWidth?: number;
  disabled?: boolean;
}

const CustomSelectComponent: React.FC<CustomSelectProps> = ({
  value,
  options = [],
  onChange,
  minWidth = 120,
  disabled = false,
}) => {

  console.log("Rendering custom select")
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      size="small"
      sx={{ minWidth, width: "100%" }}
    >
      {options.length > 0 ? (
        options.map((opt) => (
          <MenuItem key={opt.id} value={opt.id}>
            {opt.label}
          </MenuItem>
        ))
      ) : (
        <MenuItem disabled>No options</MenuItem>
      )}
    </Select>
  );
};

// ✅ Memoize here
export const CustomSelect = React.memo(CustomSelectComponent);

