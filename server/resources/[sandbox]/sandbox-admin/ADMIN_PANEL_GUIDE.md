# Comprehensive Admin Panel - User Guide

## Overview

The Sandbox Admin Panel is a comprehensive administrative interface built with React and Tailwind CSS, providing both in-game and web-based dashboards for managing your FiveM server.

## Features

### 1. **Dashboard**
- Real-time server statistics
- Player count history with charts
- Queue status monitoring
- Server uptime and health metrics

### 2. **Player Management**
- View all connected players
- Kick/Ban players with custom durations
- View player information (Discord, identifier, characters)
- Role and permission management
- Teleport actions (bring, goto)
- Heal players
- Attach to players for monitoring

### 3. **Character Management**
- Search for characters by name or SID
- View character details and jobs
- Track online/offline status
- View all characters associated with a player

### 4. **Vehicle Management**
- View all active owned vehicles
- Vehicle actions (repair, explode, fuel, delete)
- Lock/unlock vehicles
- Sit inside vehicles remotely
- View current vehicle details

### 5. **Server Configuration**
- Edit server name
- Adjust max players
- Toggle queue system
- Enable/disable whitelist
- View server version and status

### 6. **Resource Management**
- View all server resources
- Start/Stop/Restart resources
- Monitor resource status
- Real-time resource health checking
- Filter and search resources

### 7. **Logging & Monitoring**
- Real-time activity logs
- Player action tracking
- Admin action audit trail
- Server event logging
- Error monitoring
- Auto-refresh capability
- Filter logs by type (player, admin, server, error)

### 8. **Ban Management**
- View all bans (active, expired, permanent)
- Unban players
- Filter bans by status
- Search bans by name, reason, or identifier
- View ban details and expiry dates

### 9. **Command Execution**
- Execute server commands safely
- Quick command buttons
- Command history
- Output console with color-coded responses
- Common command reference

### 10. **Doorlock Management**
- View all doorlocks
- Edit doorlock permissions
- Toggle doorlock states

## Access Control

The admin panel has permission-based access:

- **Staff**: Basic features (players, characters, doorlocks)
- **Admin**: All staff features plus vehicles and vehicle actions
- **Management/Dev**: Full access to all features including:
  - Server configuration
  - Resource management
  - Command execution
  - Advanced logging

## Commands

### In-Game Commands
- `/admin` - Open admin panel (requires admin permission)
- `/staff` - Open staff panel (requires staff permission)

### Keyboard Shortcuts
- **ESC** - Close admin panel
- **Enter** - Execute command (in command console)

## UI/UX Features

### Design
- Modern, clean interface using Tailwind CSS
- Dark theme optimized for in-game viewing
- Responsive layout for different screen sizes
- Intuitive navigation with icon-based menu

### Real-Time Updates
- Auto-refreshing player lists
- Live resource status monitoring
- Real-time log streaming
- Dynamic server statistics

### Navigation
- Quick navigation buttons (back/forward)
- Breadcrumb-style page identification
- Direct player/vehicle view links
- Search and filter capabilities

## Integration

### Existing System Integration
The admin panel integrates seamlessly with:
- sandbox-base for player data and permissions
- sandbox-characters for character management
- sandbox-vehicles for vehicle operations
- oxmysql for database operations
- Discord webhooks for logging

### Event System
All admin actions are logged and tracked:
- Player kicks and bans
- Resource restarts
- Command executions
- Configuration changes
- Vehicle modifications

## Security

### Permission Checks
- All server callbacks validate permissions
- Actions logged with admin identifier
- Discord webhook notifications for sensitive actions
- IP and identifier tracking

### Action Logging
Every admin action is:
- Stored in database
- Logged to console (configurable)
- Sent to Discord (configurable)
- Timestamped and associated with admin account

## Technical Details

### Frontend Stack
- **React 17** - UI framework
- **Tailwind CSS** - Styling
- **Material-UI** - Additional components
- **Redux** - State management
- **React Router** - Navigation
- **Chart.js** - Data visualization

### Backend
- **Lua** - Server-side scripting
- **FiveM Native Functions** - Game integration
- **MySQL** - Database storage
- **Exports System** - Inter-resource communication

### Build System
- **Webpack 5** - Module bundling
- **Babel** - JavaScript transpilation
- **PostCSS** - CSS processing

## Development

### Building the UI
```bash
cd server/resources/[sandbox]/sandbox-admin/ui
npm install
npm run build
```

### Development Mode
```bash
npm start
```
This starts a development server with hot reload at http://localhost:8080

### Adding New Features

1. **Create New Page**: Add component in `ui/src/pages/YourPage/`
2. **Add Route**: Update `ui/src/containers/Groups/Admin.jsx`
3. **Add Navigation**: Update `ui/src/containers/Groups/links.js`
4. **Add Server Callback**: Update `server/callbacks.lua`
5. **Add Client Callback**: Update `client/nui.lua`

## Troubleshooting

### Admin Panel Won't Open
- Check permissions in `config/permissions.cfg`
- Verify you have staff/admin role
- Check for console errors

### Features Not Working
- Ensure sandbox-base is running
- Check server console for errors
- Verify database connection
- Check permission levels

### UI Build Errors
- Delete node_modules and reinstall: `npm install --legacy-peer-deps`
- Clear webpack cache: `rm -rf node_modules/.cache`
- Rebuild: `npm run build`

## Best Practices

1. **Always test commands** in a development environment first
2. **Document ban reasons** thoroughly
3. **Use appropriate permission levels** for staff members
4. **Regular backups** before making configuration changes
5. **Monitor logs** for unusual activity
6. **Review ban list** periodically for expired bans

## Support

For issues or feature requests:
1. Check the GitHub repository issues
2. Join the Discord server
3. Review the server logs for errors
4. Check the database for data integrity

## Credits

- Built for Sandbox RP Framework
- Uses Material-UI and Tailwind CSS
- Integrates with ox_lib and oxmysql
- React and Redux for state management

---

**Version**: 2.0.0  
**Last Updated**: December 2024  
**Framework**: Sandbox RP / FiveM
