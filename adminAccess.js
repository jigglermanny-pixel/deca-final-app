const KEY = "se_deca_admin";

export const hasAdminAccess = () => localStorage.getItem(KEY) === "DECA";

export const grantAdminAccess = (code) => {
  if (code.trim().toUpperCase() === "DECA") {
    localStorage.setItem(KEY, "DECA");
    return true;
  }
  return false;
};

export const revokeAdminAccess = () => localStorage.removeItem(KEY);