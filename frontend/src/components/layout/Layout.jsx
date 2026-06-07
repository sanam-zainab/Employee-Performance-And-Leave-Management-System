import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  AppBar, Toolbar, Typography, Drawer, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, Box, IconButton, Avatar, Divider, Chip
} from '@mui/material';
import DashboardIcon    from '@mui/icons-material/Dashboard';
import EventNoteIcon    from '@mui/icons-material/EventNote';
import StarIcon         from '@mui/icons-material/Star';
import PeopleIcon       from '@mui/icons-material/People';
import FactCheckIcon    from '@mui/icons-material/FactCheck';
import MailOutlineIcon  from '@mui/icons-material/MailOutline';
import LogoutIcon       from '@mui/icons-material/Logout';
import MenuIcon         from '@mui/icons-material/Menu';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'Dashboard',  icon: <DashboardIcon />,   path: '/dashboard',  roles: ['admin', 'manager', 'employee'] },
  { label: 'Leaves',     icon: <EventNoteIcon />,   path: '/leaves',     roles: ['admin', 'manager', 'employee'] },
  { label: 'Reviews',    icon: <StarIcon />,        path: '/reviews',    roles: ['admin', 'manager', 'employee'] },
  { label: 'Attendance', icon: <FactCheckIcon />,   path: '/attendance', roles: ['admin', 'manager', 'employee'] },
  { label: 'Messages',   icon: <MailOutlineIcon />, path: '/messages',   roles: ['admin', 'manager', 'employee'] },
  { label: 'Employees',  icon: <PeopleIcon />,      path: '/users',      roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleColor = { admin: 'error', manager: 'warning', employee: 'success' };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand */}
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" fontWeight="bold">EPLMS</Typography>
        <Typography variant="caption">Leave & Performance</Typography>
      </Box>

      {/* User info */}
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.light' }}>
          {user?.name?.[0]?.toUpperCase()}
        </Avatar>
        <Box>
          <Typography variant="body2" fontWeight="bold" noWrap>{user?.name}</Typography>
          <Chip label={user?.role} size="small" color={roleColor[user?.role]} />
        </Box>
      </Box>
      <Divider />

      {/* Nav links */}
      <List sx={{ flex: 1 }}>
        {navItems
          .filter(item => item.roles.includes(user?.role))
          .map(item => (
            <ListItem
              key={item.path}
              component={NavLink}
              to={item.path}
              sx={{
                borderRadius: 1, mx: 1, mb: 0.5,
                '&.active': { bgcolor: 'primary.light', color: 'primary.main' },
                '&:hover':  { bgcolor: 'action.hover' },
                textDecoration: 'none', color: 'text.primary',
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
      </List>
      <Divider />

      {/* Logout */}
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout} sx={{ color: 'error.main' }}>
            <ListItemIcon sx={{ minWidth: 36, color: 'error.main' }}><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* Top bar (mobile only) */}
      <AppBar position="fixed" sx={{ display: { md: 'none' }, zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" onClick={() => setMobileOpen(!mobileOpen)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" ml={1}>EPLMS</Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawer}
        </Drawer>
        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: { xs: 7, md: 0 },
          minHeight: '100vh',
          bgcolor: '#f4f6f9',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
