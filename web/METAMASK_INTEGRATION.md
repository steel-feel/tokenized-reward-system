# MetaMask Integration Guide

## Overview
The Phillip Rewards app now integrates with MetaMask for wallet connection instead of manual address input.

## Changes Made

### 1. **wallet.js** - New MetaMask Functions
Added two new async functions:

```javascript
export async function connectMetaMask()
```
- Requests MetaMask account access
- Stores the connected address in localStorage
- Sets up automatic account change listener
- Returns error if MetaMask is not installed

```javascript
export async function disconnectMetaMask()
```
- Clears the current address from state
- Allows users to disconnect wallet

### 2. **Nav.jsx** - Updated Navigation Component
**Changes:**
- Replaced manual wallet input with MetaMask connect button
- Added "Connect MetaMask" button (when not connected)
- Added "Disconnect" button (when connected)
- Added loading state during connection
- Added error display for failed connections
- Improved button colors and styling
- Better error handling with auto-dismissing messages

**New Features:**
- Status indicator showing online/offline state
- Loading indicator while connecting
- Error messages with 4-second auto-dismiss
- Separate disconnect button for better UX

### 3. **Landing.jsx** - Updated Landing Page
**Changes:**
- Replaced "Connect Wallet" with "Connect MetaMask" button
- Added loading state during connection
- Updated feature list to show "MetaMask Connected" instead of "Fully Functional"
- Improved error display
- Added proper error handling

### 4. **Button Colors & Styling**
Fixed and improved button styling:

**Primary Button (Connect MetaMask):**
- Background: Cyan (`#00d9ff`)
- Text: Black
- Hover: Lighter cyan (`#00f0ff`) with glow shadow
- Disabled: 50% opacity with cursor-not-allowed

**Secondary Button (View Rewards):**
- Border: Cyan
- Text: Cyan
- Hover: Cyan with 10% opacity background

**Disconnect Button:**
- Background: Error red with 20% opacity
- Border: Error red
- Text: Error red
- Hover: 30% opacity background

## How to Use

### Prerequisites
1. User must have MetaMask installed
2. MetaMask should be unlocked
3. User should be on a supported network (or any network)

### Connection Flow
1. User clicks "Connect MetaMask" button
2. MetaMask popup appears requesting account access
3. User selects account and clicks "Connect"
4. App stores the address in localStorage
5. Balance shows as 0 initially (can be earned from quizzes)
6. Account changes are auto-detected and updated

### Disconnection
1. User clicks "Disconnect" button
2. Current address is cleared
3. User is not connected until they click "Connect MetaMask" again

## Account Change Detection
The app automatically detects when the user switches accounts in MetaMask and updates the UI accordingly.

## Error Handling
- **MetaMask Not Installed**: Shows error message
- **User Denied Connection**: Shows error message
- **No Accounts Available**: Shows error message

All error messages auto-dismiss after 4 seconds.

## Browser Compatibility
- Chrome / Brave / Edge (with MetaMask extension)
- Firefox (with MetaMask extension)
- Any browser with MetaMask extension installed

## Testing
To test locally:
1. Install MetaMask extension
2. Create a test account or use existing
3. Run the dev server
4. Click "Connect MetaMask"
5. Approve connection in MetaMask popup
6. You'll be connected and can use all features

## Notes
- The app stores balance data locally, so each address can accumulate rewards
- Quiz completion is tracked per address
- Tokens earned persist in localStorage
- Disconnecting doesn't delete local data, just clears the active address
