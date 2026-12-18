import React from 'react';
import { ModelHeaderControl } from '@/components/ai/ModelHeaderControl';
import { JournalChatHeader } from '@/components/chat/JournalChatHeader';

interface IntentionChatHeaderProps {
    personaName: string;
    onOpenPersona: () => void;
    onOpenDrafts: () => void;
    onClose: () => void;
    onOpenModelPicker?: () => void;
    modelPickerDisabled?: boolean;
    /** Whether the transcript shows the companion's reasoning + tool calls. */
    showThinking?: boolean;
    /** Flips the transcript's thinking/tool layer. Omit to hide the control. */
    onToggleThinking?: () => void;
}

export function IntentionChatHeader({
    personaName,
    onOpenPersona,
    onOpenDrafts,
    onClose,
    onOpenModelPicker,
    modelPickerDisabled = false,
    showThinking = true,
    onToggleThinking,
}: IntentionChatHeaderProps) {
    return (
        <JournalChatHeader
            ritual
            persona={personaName}
            onPersona={onOpenPersona}
            onDrafts={onOpenDrafts}
            onClose={onClose}
            modelControl={<ModelHeaderControl onPress={onOpenModelPicker} disabled={modelPickerDisabled} />}
            showThinking={showThinking}
            onToggleThinking={onToggleThinking}
        />
    );
}
