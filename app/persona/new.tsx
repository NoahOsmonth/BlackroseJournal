import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PersonaForm, PersonaFormValues } from '@/components/personas/PersonaForm';
import { PersonaFormSkeleton } from '@/components/personas/PersonaFormSkeleton';
import { usePersonas } from '@/hooks/personas/usePersonas';
import {
    clearPersonaDraftSettings,
    loadPersonaDraftSettings,
    savePersonaDraftSettings,
} from '@/services/personas/personaDraftSettings';

const defaultValues: PersonaFormValues = {
    name: '',
    tagline: '',
    voice: 'Onyx',
    prompt: '',
    model: 'nvidia/nemotron-3-ultra-550b-a55b',
    imagination: 25,
    avatarKey: 'persona-default',
};

export default function NewPersonaScreen() {
    const router = useRouter();
    const { create } = usePersonas();
    const isDark = useColorScheme() === 'dark';
    const [values, setValues] = useState<PersonaFormValues>(defaultValues);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isActive = true;
        const loadDraft = async () => {
            const draft = await loadPersonaDraftSettings();
            setIsLoading(false);
            if (!isActive || !draft) return;
            setValues((prev) => ({
                ...prev,
                model: draft.model,
                imagination: draft.imagination,
            }));
        };
        loadDraft();
        return () => {
            isActive = false;
        };
    }, []);

    const handleSubmit = async (form: PersonaFormValues) => {
        await create({
            name: form.name,
            tagline: form.tagline,
            voice: form.voice,
            prompt: form.prompt,
            model: form.model,
            imagination: form.imagination,
            avatarKey: form.avatarKey,
        });
        await clearPersonaDraftSettings();
        router.back();
    };

    const handleAdvanced = async () => {
        await savePersonaDraftSettings({ model: values.model, imagination: values.imagination });
        router.push('/persona/advanced');
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="px-5 pt-3">
                <Pressable
                    onPress={() => router.push('/persona/generate')}
                    accessibilityRole="button"
                    accessibilityLabel="Generate persona with AI"
                    className="min-h-12 flex-row items-center justify-center gap-2 rounded-[14px] bg-surface-light dark:bg-surface-dark"
                >
                    <MaterialIcons
                        name="auto-awesome"
                        size={18}
                        color={isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent}
                    />
                    <Text
                        className="font-sans-medium text-[15px] text-text-light dark:text-text-dark"
                        style={{ fontFamily: 'PlusJakartaSansMedium' }}
                    >
                        Generate with AI
                    </Text>
                </Pressable>
            </View>
            {isLoading ? (
                <PersonaFormSkeleton />
            ) : (
                <PersonaForm
                    title="New voice"
                    submitLabel="Create"
                    initialValues={values}
                    onChange={setValues}
                    onBack={() => router.back()}
                    onSubmit={handleSubmit}
                    onAdvanced={handleAdvanced}
                />
            )}
        </SafeAreaView>
    );
}
