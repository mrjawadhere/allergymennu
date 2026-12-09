import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { SAMPLE_THAI_MENU, SAMPLE_THAI_MENU_IMAGE } from '../data/sampleThaiMenu';
import {
  DEMO_PROFILE_DETAILS,
  SAMPLE_URDU_MENU,
  SAMPLE_URDU_MENU_IMAGE,
} from '../data/sampleUrduMenu';
import type {
  AllergyProfile,
  MenuExtractionResult,
  MenuSafetyReport,
  SafetyStatus,
} from '../types/allergy';
import { evaluateMenuSafety } from '../utils/safetyEngine';
import {
  isAlertableVerdict,
  playVerdictAlertTone,
  type AlertTonePreset,
  type AlertableVerdict,
} from '../utils/verdictAlerts';

const PROFILE_STORAGE_KEY = 'allergymenu_profile_v1';
const THEME_STORAGE_KEY = 'allergymenu_theme_v1';
const ALERT_ENABLED_STORAGE_KEY = 'allergymenu_alert_enabled_v1';
const ALERT_PRESET_STORAGE_KEY = 'allergymenu_alert_preset_v1';

export const DEFAULT_PROFILE: AllergyProfile = {
  dinerName: DEMO_PROFILE_DETAILS.dinerName,
  allergyText: DEMO_PROFILE_DETAILS.allergyText,
  severity: DEMO_PROFILE_DETAILS.severity,
  carriesEpiPen: DEMO_PROFILE_DETAILS.carriesEpiPen,
  strictCrossContact: DEMO_PROFILE_DETAILS.strictCrossContact,
  updatedAt: new Date().toISOString(),
};

export interface ScanErrorState {
  code: string;
  message: string;
}

export interface VerdictAlertEvent {
  verdict: AlertableVerdict;
  preset: AlertTonePreset;
  timestamp: number;
}

interface AllergyContextValue {
  profile: AllergyProfile;
  saveProfile: (next: Omit<AllergyProfile, 'updatedAt'>) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  alertEnabled: boolean;
  setAlertEnabled: (enabled: boolean) => void;
  toggleAlertEnabled: () => void;
  alertPreset: AlertTonePreset;
  setAlertPreset: (preset: AlertTonePreset) => void;
  lastAlertEvent: VerdictAlertEvent | null;
  triggerVerdictAlert: (
    verdict: SafetyStatus,
    options?: { force?: boolean; presetOverride?: AlertTonePreset }
  ) => Promise<void>;
  extractionResult: MenuExtractionResult | null;
  setExtractionResult: (result: MenuExtractionResult | null) => void;
  safetyReport: MenuSafetyReport | null;
  capturedImageUrl: string | null;
  setCapturedImageUrl: (url: string | null) => void;
  scanError: ScanErrorState | null;
  setScanError: (err: ScanErrorState | null) => void;
  loadSampleThaiMenu: (overrideAllergyText?: string) => void;
  loadSampleUrduMenu: (overrideAllergyText?: string) => void;
  loadDemoProfile: () => void;
  simulateApiFailure: () => void;
  diagnosticsOpen: boolean;
  setDiagnosticsOpen: (open: boolean) => void;
  readStoredProfile: () => AllergyProfile | null;
}

const AllergyContext = createContext<AllergyContextValue | null>(null);

function loadInitialProfile(): AllergyProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<AllergyProfile>;
    return {
      dinerName: typeof parsed.dinerName === 'string' ? parsed.dinerName : '',
      allergyText:
        typeof parsed.allergyText === 'string'
          ? parsed.allergyText
          : DEFAULT_PROFILE.allergyText,
      severity:
        parsed.severity === 'anaphylactic' ||
        parsed.severity === 'high' ||
        parsed.severity === 'moderate' ||
        parsed.severity === 'intolerance'
          ? parsed.severity
          : 'anaphylactic',
      carriesEpiPen:
        typeof parsed.carriesEpiPen === 'boolean' ? parsed.carriesEpiPen : true,
      strictCrossContact:
        typeof parsed.strictCrossContact === 'boolean'
          ? parsed.strictCrossContact
          : true,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function loadInitialAlertEnabled(): boolean {
  try {
    const stored = window.localStorage.getItem(ALERT_ENABLED_STORAGE_KEY);
    if (stored === 'false') return false;
    if (stored === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

function loadInitialAlertPreset(): AlertTonePreset {
  try {
    const stored = window.localStorage.getItem(ALERT_PRESET_STORAGE_KEY);
    if (
      stored === 'high-clarity' ||
      stored === 'noisy-venue' ||
      stored === 'soft-chime'
    ) {
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return 'high-clarity';
}

export function AllergyProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<AllergyProfile>(loadInitialProfile);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [alertEnabled, setAlertEnabledState] = useState<boolean>(
    loadInitialAlertEnabled
  );
  const [alertPreset, setAlertPresetState] = useState<AlertTonePreset>(
    loadInitialAlertPreset
  );
  const [lastAlertEvent, setLastAlertEvent] =
    useState<VerdictAlertEvent | null>(null);
  const [extractionResult, setExtractionResult] =
    useState<MenuExtractionResult | null>(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [scanError, setScanError] = useState<ScanErrorState | null>(null);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setAlertEnabled = useCallback((enabled: boolean) => {
    setAlertEnabledState(enabled);
    try {
      window.localStorage.setItem(ALERT_ENABLED_STORAGE_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const toggleAlertEnabled = useCallback(() => {
    setAlertEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(ALERT_ENABLED_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setAlertPreset = useCallback((preset: AlertTonePreset) => {
    setAlertPresetState(preset);
    try {
      window.localStorage.setItem(ALERT_PRESET_STORAGE_KEY, preset);
    } catch {
      // ignore
    }
  }, []);

  const triggerVerdictAlert = useCallback(
    async (
      verdict: SafetyStatus,
      options?: { force?: boolean; presetOverride?: AlertTonePreset }
    ) => {
      if (!isAlertableVerdict(verdict)) return;
      const shouldPlay = options?.force === true || alertEnabled;
      if (!shouldPlay) return;

      const activePreset = options?.presetOverride ?? alertPreset;
      const spec = await playVerdictAlertTone(verdict, {
        preset: activePreset,
        enabled: true,
      });

      if (spec) {
        setLastAlertEvent({
          verdict: spec.verdict,
          preset: spec.preset,
          timestamp: Date.now(),
        });
      }
    },
    [alertEnabled, alertPreset]
  );

  const saveProfile = (next: Omit<AllergyProfile, 'updatedAt'>) => {
    const full: AllergyProfile = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setProfile(full);
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(full));
    } catch {
      // ignore
    }
  };

  const readStoredProfile = (): AllergyProfile | null => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AllergyProfile;
    } catch {
      return null;
    }
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const loadSampleThaiMenu = (overrideAllergyText?: string) => {
    setScanError(null);
    setCapturedImageUrl(SAMPLE_THAI_MENU_IMAGE);
    setExtractionResult(SAMPLE_THAI_MENU);
    if (overrideAllergyText !== undefined) {
      saveProfile({
        ...profile,
        allergyText: overrideAllergyText,
      });
    } else if (!profile.allergyText.trim()) {
      saveProfile({
        ...profile,
        allergyText: 'peanuts, including peanut oil',
      });
    }
  };

  const loadSampleUrduMenu = (overrideAllergyText?: string) => {
    setScanError(null);
    setCapturedImageUrl(SAMPLE_URDU_MENU_IMAGE);
    setExtractionResult(SAMPLE_URDU_MENU);
    if (overrideAllergyText !== undefined) {
      saveProfile({
        ...profile,
        allergyText: overrideAllergyText,
      });
    } else if (!profile.allergyText.trim()) {
      saveProfile({
        ...profile,
        allergyText: 'peanuts, including peanut oil',
      });
    }
  };

  const loadDemoProfile = () => {
    saveProfile({ ...DEMO_PROFILE_DETAILS });
  };

  const simulateApiFailure = () => {
    setExtractionResult(null);
    setScanError({
      code: 'SIMULATED_API_FAILURE',
      message:
        'Simulated network failure while decoding menu photo. Your saved Allergy Passport remains intact.',
    });
  };

  const safetyReport = useMemo(() => {
    if (!extractionResult) return null;
    return evaluateMenuSafety(extractionResult, profile);
  }, [extractionResult, profile]);

  return (
    <AllergyContext.Provider
      value={{
        profile,
        saveProfile,
        theme,
        toggleTheme,
        alertEnabled,
        setAlertEnabled,
        toggleAlertEnabled,
        alertPreset,
        setAlertPreset,
        lastAlertEvent,
        triggerVerdictAlert,
        extractionResult,
        setExtractionResult,
        safetyReport,
        capturedImageUrl,
        setCapturedImageUrl,
        scanError,
        setScanError,
        loadSampleThaiMenu,
        loadSampleUrduMenu,
        loadDemoProfile,
        simulateApiFailure,
        diagnosticsOpen,
        setDiagnosticsOpen,
        readStoredProfile,
      }}
    >
      {children}
    </AllergyContext.Provider>
  );
}

export function useAllergy() {
  const ctx = useContext(AllergyContext);
  if (!ctx) {
    throw new Error('useAllergy must be used inside AllergyProvider');
  }
  return ctx;
}
