import React from 'react';
import AppShell from './AppShell';

// User pages: Header + collapsible Sidebar + Footer (see AppShell)
const UserLayout = ({ children }) => <AppShell variant="user">{children}</AppShell>;

export default UserLayout;
