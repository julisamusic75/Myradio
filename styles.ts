import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 18,
  },

  // Header styles
  header: {
    backgroundColor: '#1e1e1e',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2c2c2c',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1db954',
    marginBottom: 12,
  },
  headerUserInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  userInfoText: {
    fontSize: 14,
    color: '#b3b3b3',
  },

  // Button styles
  primaryButton: {
    backgroundColor: '#1db954',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginVertical: 8,
  },
  secondaryButton: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginVertical: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  addStationButton: {
    backgroundColor: '#1db954',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  logoutButton: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  resetButton: {
    backgroundColor: '#f44336',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },

  // Filter styles
  filters: {
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderBottomColor: '#2c2c2c',
  },
  filterSelect: {
    marginBottom: 16,
  },
  filterLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  filterDropdown: {
    backgroundColor: '#2c2c2c',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#404040',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterDropdownText: {
    color: '#ffffff',
    fontSize: 16,
    flex: 1,
  },
  filterOption: {
    backgroundColor: '#2c2c2c',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
  },
  filterOptionActive: {
    backgroundColor: '#1db954',
  },
  filterOptionText: {
    color: '#ffffff',
    fontSize: 16,
  },
  filterOptionTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  filterChip: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#1db954',
  },
  filterChipText: {
    color: '#b3b3b3',
    fontSize: 14,
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },

  // Station list styles
  stationList: {
    flex: 1,
    padding: 16,
  },
  stationItem: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationItemActive: {
    backgroundColor: '#1db954',
  },
  stationMainContent: {
    flex: 1,
  },
  stationInfo: {
    flex: 1,
  },
  stationName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  stationMeta: {
    color: '#b3b3b3',
    fontSize: 14,
  },
  stationControls: {
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    backgroundColor: '#2c2c2c',
    padding: 8,
    borderRadius: 8,
  },

  // Empty state styles
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyStateTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyStateText: {
    color: '#b3b3b3',
    fontSize: 16,
    textAlign: 'center',
  },

  // Player styles
  player: {
    backgroundColor: '#1e1e1e',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#2c2c2c',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerInfo: {
    flex: 1,
  },
  playerStatus: {
    color: '#1db954',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  playerStationName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  playerControls: {
    marginHorizontal: 16,
  },
  playPauseButton: {
    backgroundColor: '#1db954',
    padding: 12,
    borderRadius: 24,
  },
  volumeControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  volumeSlider: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  volumeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },

  // Authentication styles
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
    padding: 32,
  },
  authForm: {
    backgroundColor: '#1e1e1e',
    padding: 32,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
  },
  authTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  authInput: {
    backgroundColor: '#2c2c2c',
    color: '#ffffff',
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#404040',
  },
  input: {
    backgroundColor: '#2c2c2c',
    color: '#ffffff',
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#404040',
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  authButton: {
    backgroundColor: '#1db954',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  authButtonDisabled: {
    backgroundColor: '#666666',
  },
  authButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  authToggle: {
    alignItems: 'center',
    marginTop: 16,
  },
  authToggleText: {
    color: '#1db954',
    fontSize: 14,
  },
  authInfo: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#2c2c2c',
    borderRadius: 8,
  },
  authInfoText: {
    color: '#b3b3b3',
    fontSize: 12,
    lineHeight: 18,
  },
  toggleButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  toggleText: {
    color: '#1db954',
    fontSize: 14,
  },

  // Modal styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: '#1e1e1e',
    padding: 24,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },

  // User Management styles
  userManagementContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  userManagementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderBottomColor: '#2c2c2c',
  },
  userManagementTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addUserButton: {
    backgroundColor: '#1db954',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  manageUsersButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  userList: {
    flex: 1,
    padding: 16,
  },
  userItem: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  userRole: {
    color: '#b3b3b3',
    fontSize: 14,
  },
  userControls: {
    flexDirection: 'row',
    gap: 8,
  },
  userManagementModal: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    width: '90%',
    height: '80%',
    maxWidth: 600,
  },
  userManagementModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2c2c2c',
  },
  userManagementModalTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  roleSelector: {
    marginBottom: 16,
  },
  roleLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  roleOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    backgroundColor: '#2c2c2c',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#404040',
  },
  roleOptionActive: {
    backgroundColor: '#1db954',
    borderColor: '#1db954',
  },
  roleOptionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  roleOptionTextActive: {
    color: '#ffffff',
  },
});

export default styles;
