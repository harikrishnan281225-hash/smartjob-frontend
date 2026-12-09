import React from 'react';
import AppShell from './AppShell';

// Admin pages: Header + collapsible Sidebar + Footer (see AppShell)
const SidebarLayout = ({ children }) => <AppShell variant="admin">{children}</AppShell>;

export default SidebarLayout;
