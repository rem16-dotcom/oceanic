import { Alert, Platform } from 'react-native';

// Alert.alert with buttons is a no-op on react-native-web, so fall back to the
// browser dialogs there. On iOS/Android the native alerts are used.

export function notify(title: string, message: string, onOk?: () => void) {
    if (Platform.OS === 'web') {
        window.alert(`${title}\n\n${message}`);
        onOk?.();
        return;
    }

    Alert.alert(title, message, [{ text: 'OK', onPress: onOk }]);
}

export function confirmAction(
    title: string,
    message: string,
    confirmLabel: string,
    onConfirm: () => void,
) {
    if (Platform.OS === 'web') {
        if (window.confirm(`${title}\n\n${message}`)) {
            onConfirm();
        }
        return;
    }

    Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
}
