import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Chip,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import LanguageIcon from '@mui/icons-material/Language';
import EmailIcon from '@mui/icons-material/Email';
import PersonIcon from '@mui/icons-material/Person';
import { useTheme } from '@mui/material/styles';
import { useLanguage } from '../contexts/LanguageContext';

const NavBar = ({ onMenuClick, onLogout }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [anchorEl, setAnchorEl] = useState(null);
  const [languageAnchorEl, setLanguageAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleLanguageMenu = (event) => {
    setLanguageAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLanguageClose = () => {
    setLanguageAnchorEl(null);
  };

  const handleLogout = () => {
    // Clear localStorage and update login state
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('sidebarOpen');
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
    handleClose();
  };



  return (
    <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <IconButton
          color="inherit"
          aria-label="open drawer"
          onClick={onMenuClick}
          edge="start"
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>
        <MedicalServicesIcon sx={{ mr: 2 }} />
        <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
          {t('Diabetes Prediction System')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Chip
            icon={<LanguageIcon />}
            label={language === 'en' ? 'EN' : 'FR'}
            onClick={handleLanguageMenu}
            sx={{ mr: 1, cursor: 'pointer' }}
          />
          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleMenu}
            color="inherit"
          >
            <AccountCircleIcon />
          </IconButton>

          {/* Language Menu */}
          <Menu
            id="language-menu"
            anchorEl={languageAnchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(languageAnchorEl)}
            onClose={handleLanguageClose}
          >
            <MenuItem onClick={() => {
              setLanguage('en');
              handleLanguageClose();
            }}>
              <LanguageIcon sx={{ mr: 1 }} />
              {t('English')}
            </MenuItem>
            <MenuItem onClick={() => {
              setLanguage('fr');
              handleLanguageClose();
            }}>
              <LanguageIcon sx={{ mr: 1 }} />
              {t('Français')}
            </MenuItem>
          </Menu>

          {/* Account Menu */}
          <Menu
            id="account-menu"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem onClick={handleClose}>
              <PersonIcon sx={{ mr: 1 }} />
              {t('Profile')}
            </MenuItem>
            <MenuItem onClick={handleClose}>
              <EmailIcon sx={{ mr: 1 }} />
              {t('Email')}
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleClose}>
              <SettingsIcon sx={{ mr: 1 }} />
              {t('Settings')}
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              {t('Logout')}
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
