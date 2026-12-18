import { journalPage, writerType } from '@/components/chat/journalPage';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  Platform,
  TextInput,
  TextInputKeyPressEventData,
  TextStyle,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

export interface InlineTypingInputRef {
  focus: () => void;
  blur: () => void;
  clear: () => void;
  /** Seed the slip with a stem the writer completes, then focus it. */
  setText: (text: string) => void;
}

interface InlineTypingInputProps {
  journal?: boolean;
  onSubmit: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  onTextChange?: (text: string) => void;
  /**
   * Fires when the slip takes or loses focus. The screen uses it to push the
   * transcript to its end, so the verbs stay above the keyboard when the writer
   * taps back into a slip that has scrolled away (no keyboard event fires then).
   */
  onFocusChange?: (isFocused: boolean) => void;
}

// Shared writing field. Its parent owns the visual surface and the footer actions.
export const InlineTypingInput = forwardRef<InlineTypingInputRef, InlineTypingInputProps>(
  ({ onSubmit, journal = false, disabled = false, placeholder = "Write what's true…", onTextChange, onFocusChange }, ref) => {
    const [text, setText] = useState('');
    const inputRef = useRef<TextInput>(null);
    const colorScheme = useColorScheme();
    const { colorTheme } = useThemeSettings();
    const isDark = colorScheme === 'dark';
    const colors = colorTheme.colors;
    const page = journalPage(isDark);
    const inputTextColor = journal ? page.ink : (isDark ? colors.chatUserTextDark : colors.chatUserTextLight);
    const placeholderColor = journal ? page.secondary : (isDark ? colors.secondaryTextDark : colors.secondaryTextLight);

    const updateText = (nextText: string) => {
      setText(nextText);
      onTextChange?.(nextText);
    };

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
      blur: () => inputRef.current?.blur(),
      clear: () => updateText(''),
      setText: (next: string) => {
        updateText(next);
        inputRef.current?.focus();
      },
    }));

    const handleSubmit = () => {
      const trimmed = text.trim();
      if (trimmed && !disabled) {
        onSubmit(trimmed);
        updateText('');
      }
    };

    const handleKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
      if (Platform.OS === 'web') {
        const nativeEvent = e.nativeEvent as TextInputKeyPressEventData & { shiftKey?: boolean };
        if (nativeEvent.key === 'Enter' && !nativeEvent.shiftKey) {
          e.preventDefault?.();
          handleSubmit();
        }
      }
    };

    const handleSubmitEditing = () => {
      if (Platform.OS !== 'web') {
        handleSubmit();
      }
    };

    return (
      <Animated.View
        entering={FadeIn.duration(300)}
        className={`w-full ${disabled ? 'opacity-60' : ''}`}
      >
        <View className="flex-row items-start">
          <TextInput
            ref={inputRef}
            className={journal ? 'min-h-[26px] flex-1 py-0' : 'min-h-[25px] flex-1 py-0 text-[16.5px] leading-[25px] text-user-text dark:text-user-text-dark'}
            cursorColor={journal ? page.control : undefined}
            value={text}
            onChangeText={updateText}
            onFocus={() => {
              onFocusChange?.(true);
            }}
            onBlur={() => {
              onFocusChange?.(false);
            }}
            onKeyPress={handleKeyPress}
            onSubmitEditing={handleSubmitEditing}
            placeholder={placeholder}
            placeholderTextColor={placeholderColor}
            multiline
            blurOnSubmit={false}
            editable={!disabled}
            autoFocus
            accessibilityLabel="Write"
            style={{
              outlineStyle: 'none',
              borderWidth: 0,
              // In the journal the transcript, not the field, owns scrolling.
              // Let the web textarea shrink below its intrinsic column width at large text sizes.
              ...(journal ? { minWidth: 0 } : { textAlignVertical: 'top' as const, maxHeight: 125 }),
              backgroundColor: 'transparent',
              color: inputTextColor,
              ...(journal ? writerType : { fontFamily: 'PlusJakartaSansRegular', fontSize: 16.5, lineHeight: 25 }),
              ...(journal && Platform.OS === 'web' ? { caretColor: page.control } : {}),
            } as TextStyle & { outlineStyle: 'none' }}
          />
        </View>
      </Animated.View>
    );
  }
);

InlineTypingInput.displayName = 'InlineTypingInput';
