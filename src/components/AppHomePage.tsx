"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import moment from "moment-hijri";
import { Mosque } from "@/types/prayer-times";
import { usePersistedMosque } from "@/hooks/use-persisted-mosque";
import {
    getPrayerTimesForDate,
    getIqamahTimesForSpecificDate,
    getCurrentPrayer,
    getDateInSheffield,
    getNextPrayerAndCountdown,
    formatDateForDisplay,
    formatTo12Hour,
    isDateInRamadanPeriod,
} from "@/lib/prayer-times";
import { DailyPrayerTimes, DailyIqamahTimes } from "@/types/prayer-times";
import MasjidlyHomeHero, { type HeroPrayerItem } from "@/components/MasjidlyHomeHero";
import MosqueTabs from "@/components/MosqueTabs";
import { useCompassHeading } from "@/hooks/use-compass-heading";
import { duhaWindow, selectAsrIqamah, splitIqamahTimes } from "@/lib/prayer-extras";
import { qiblaBearing } from "@/lib/qibla";
import { useMasjidlyTheme } from "@/contexts/MasjidlyThemeContext";
import { displayIqamah } from "@/lib/display-iqamah";
import type { InitialHomePrayerWidgetData } from "@/lib/home-prayer-widget-data";
import {
    MASJIDLY_MODERN_SKIES,
    mutedTextForTheme,
    textColorForTheme,
    themeFromPrayerName,
} from "@/lib/masjidly-theme";

interface AppHomePageProps {
    mosques: Mosque[];
    initialPrayerWidgetData?: InitialHomePrayerWidgetData | null;
    /** The card on a mosque page: that one mosque, and nothing saved or re-themed. */
    embedded?: boolean;
}

export default function AppHomePage({ mosques, initialPrayerWidgetData = null, embedded = false }: AppHomePageProps) {
    const {
        selectedMosque,
        setSelectedMosque,
        isHydrated,
    } = usePersistedMosque(mosques, initialPrayerWidgetData?.mosque ?? (embedded ? mosques[0] : null), !embedded);
    const { theme, setTheme, uses24HourTime, showIqamahTime, showDuhaTime, showQibla, asrPreference } = useMasjidlyTheme();
    const mosque = selectedMosque;
    const compass = useCompassHeading(showQibla && !embedded);
    const [isUnavailable, setIsUnavailable] = useState(false);
    const formatTime = (hhmm: string) => (uses24HourTime ? hhmm : formatTo12Hour(hhmm));
    const latestFetchRequestRef = useRef(0);

    const [prayerTimes, setPrayerTimes] = useState<DailyPrayerTimes | null>(
        initialPrayerWidgetData?.prayerTimes ?? null,
    );
    const [iqamahTimes, setIqamahTimes] = useState<DailyIqamahTimes | null>(
        initialPrayerWidgetData?.iqamahTimes ?? null,
    );
    const [currentPrayer, setCurrentPrayer] = useState<string | null>(null);
    const [nextPrayer, setNextPrayer] = useState<{ name: string; time: string } | null>(null);
    const [countdown, setCountdown] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);
    const [isIqamahCountdown, setIsIqamahCountdown] = useState(false);
    const [isJummahCountdown, setIsJummahCountdown] = useState(false);
    const [selectedDate, setSelectedDate] = useState(() => {
        if (initialPrayerWidgetData?.selectedDate) {
            const initialDate = new Date(initialPrayerWidgetData.selectedDate);
            if (!Number.isNaN(initialDate.getTime())) {
                return initialDate;
            }
        }
        const { year, month, day } = getDateInSheffield(new Date());
        return new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
    });
    const [currentTime, setCurrentTime] = useState(selectedDate);
    const [hijriDate, setHijriDate] = useState("");
    const [selectedPrayerIndex, setSelectedPrayerIndex] = useState(0);
    const [showHeroCountdown, setShowHeroCountdown] = useState(false);

    const SHEFFIELD_TZ = "Europe/London";

    const getHijriDate = (date: Date) => {
        try {
            const { year, month, day } = getDateInSheffield(date);
            const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
            const hijriMoment = moment(noonUtc);
            const hijriMonthsEnglish = [
                "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
                "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
                "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
            ];
            return `${hijriMoment.iDate()} ${hijriMonthsEnglish[hijriMoment.iMonth()]} ${hijriMoment.iYear()} AH`;
        } catch {
            return "";
        }
    };

    /** Single-line friendly labels for narrow headers (avoids splitting multi-word months). */
    const getHijriDateCompact = (date: Date) => {
        try {
            const { year, month, day } = getDateInSheffield(date);
            const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
            const hijriMoment = moment(noonUtc);
            const hijriMonthsShort = [
                "Muh.", "Saf.", "Rab.I", "Rab.II", "Jum.I", "Jum.II", "Raj.", "Sha.",
                "Ram.", "Shaw.", "Dh.Q.", "Dh.H.",
            ];
            return `${hijriMoment.iDate()} ${hijriMonthsShort[hijriMoment.iMonth()]} ${hijriMoment.iYear()}`;
        } catch {
            return "";
        }
    };

    const isToday = useMemo(() => {
        const sel = getDateInSheffield(selectedDate);
        const n = getDateInSheffield(new Date());
        return sel.year === n.year && sel.month === n.month && sel.day === n.day;
    }, [selectedDate, currentTime]);

    const isFridaySelected = useMemo(() => {
        const weekday = new Intl.DateTimeFormat("en-GB", {
            timeZone: SHEFFIELD_TZ,
            weekday: "long",
        }).format(selectedDate);
        return weekday === "Friday";
    }, [selectedDate]);

    const jummahSummaryTime = useMemo(() => {
        const j = iqamahTimes?.jummah?.trim();
        if (!j || j === "-" || j === "-") return null;
        return j;
    }, [iqamahTimes]);

    useEffect(() => {
        if (!isHydrated || !mosque) return;

        const activeMosque = mosque;
        const requestId = ++latestFetchRequestRef.current;
        let isActive = true;

        async function fetchTimes() {
            try {
                const [times, iqamah] = await Promise.all([
                    getPrayerTimesForDate(activeMosque.slug, selectedDate),
                    getIqamahTimesForSpecificDate(activeMosque.slug, selectedDate),
                ]);
                if (!isActive || latestFetchRequestRef.current !== requestId) return;
                setIsUnavailable(false);
                setPrayerTimes(times);
                setIqamahTimes(iqamah);
                setCurrentPrayer(getCurrentPrayer(times));
                setHijriDate(getHijriDate(selectedDate));
            } catch (e) {
                if (!isActive || latestFetchRequestRef.current !== requestId) return;
                console.error("Failed to fetch times:", e);
                setPrayerTimes(null);
                setIqamahTimes(null);
                setCountdown(null);
                setNextPrayer(null);
                setIsUnavailable(true);
            }
        }
        fetchTimes();

        return () => {
            isActive = false;
        };
    }, [isHydrated, mosque, selectedDate]);

    useEffect(() => {
        if (!isToday) {
            setCurrentPrayer(null);
            setNextPrayer(null);
            setCountdown(null);
            return;
        }
        if (!prayerTimes || !iqamahTimes || !mosque) return;

        const updateCountdown = () => {
            setCurrentTime(new Date());
            setCurrentPrayer(getCurrentPrayer(prayerTimes));
            const preferred = { ...iqamahTimes, asr: selectAsrIqamah(iqamahTimes.asr, prayerTimes.asr, asrPreference) };
            const result = getNextPrayerAndCountdown(prayerTimes, preferred, {
                selectedDate,
            });
            setNextPrayer(result.nextPrayer);
            setCountdown(result.countdown);
            setIsIqamahCountdown(result.isIqamah);
            setIsJummahCountdown(result.isJummah ?? false);
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, [prayerTimes, iqamahTimes, isToday, selectedDate, mosque, asrPreference]);

    // Clock tick when not viewing today (countdown effect handles when isToday)
    useEffect(() => {
        if (isToday) return;
        const interval = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, [isToday]);

    const heroPrayers = useMemo<HeroPrayerItem[]>(() => {
        if (!prayerTimes || !mosque) return [];
        const iq = iqamahTimes ? displayIqamah(iqamahTimes, prayerTimes) : null;
        const getIq = (key: string): string => {
            if (!iq) return "-";
            switch (key) {
                case "Fajr":
                    return iq.fajr;
                case "Dhuhr":
                    return iq.dhuhr;
                case "Asr":
                    return selectAsrIqamah(iq.asr, prayerTimes.asr, asrPreference);
                case "Maghrib":
                    return iq.maghrib;
                case "Isha":
                    return iq.isha;
                default:
                    return "-";
            }
        };

        const dhuhrLabel = isFridaySelected ? "Jummah" : "Dhuhr";
        const jummahSlots = splitIqamahTimes(jummahSummaryTime ?? undefined);
        const dhuhrAdhan = isFridaySelected ? (jummahSlots[0] ?? prayerTimes.dhuhr) : prayerTimes.dhuhr;
        const dhuhrIqamah = isFridaySelected ? null : getIq("Dhuhr");
        const secondJummah =
            isFridaySelected && showIqamahTime && jummahSlots[1] ? `Jummah 2: ${formatTime(jummahSlots[1])}` : null;
        const duha = showDuhaTime ? duhaWindow(prayerTimes.sunrise, prayerTimes.dhuhr) : null;
        const duhaLine = duha ? `Duha: ${formatTime(duha.start)} to ${formatTime(duha.end)}` : null;

        return [
            { id: "fajr", label: "Fajr", letter: "F", adhan: prayerTimes.fajr, iqamah: getIq("Fajr"), theme: "fajr" },
            { id: "sunrise", label: "Sunrise", letter: "S", adhan: prayerTimes.sunrise || "-", iqamah: null, note: duhaLine, theme: "sunrise" },
            { id: "dhuhr", label: dhuhrLabel, letter: isFridaySelected ? "J" : "D", adhan: dhuhrAdhan, iqamah: dhuhrIqamah, note: secondJummah, theme: "dhuhr" },
            { id: "asr", label: "Asr", letter: "A", adhan: prayerTimes.asr, iqamah: getIq("Asr"), theme: "asr" },
            { id: "maghrib", label: "Maghrib", letter: "M", adhan: prayerTimes.maghrib, iqamah: getIq("Maghrib"), theme: "maghrib" },
            { id: "isha", label: "Isha", letter: "I", adhan: prayerTimes.isha, iqamah: getIq("Isha"), theme: "isha" },
        ];
    }, [prayerTimes, iqamahTimes, mosque, selectedDate, isFridaySelected, jummahSummaryTime, asrPreference, showDuhaTime, showIqamahTime, uses24HourTime]);

    // Keep selected index in range when prayer list changes
    useEffect(() => {
        if (heroPrayers.length === 0) return;
        if (selectedPrayerIndex >= heroPrayers.length) {
            setSelectedPrayerIndex(0);
        }
    }, [heroPrayers.length, selectedPrayerIndex]);

    // Auto-select next prayer once when the next prayer changes (Masjidly onAppear).
    useEffect(() => {
        if (!isToday || heroPrayers.length === 0) return;
        if (nextPrayer?.name) {
            const key = nextPrayer.name.toLowerCase();
            const idx = heroPrayers.findIndex((p) => {
                if (key === "jummah") return p.id === "dhuhr";
                return p.id === key || p.label.toLowerCase() === key;
            });
            if (idx >= 0) setSelectedPrayerIndex(idx);
            return;
        }
        const ishaIdx = heroPrayers.findIndex((p) => p.id === "isha");
        if (ishaIdx >= 0) setSelectedPrayerIndex(ishaIdx);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: follow next prayer only
    }, [isToday, nextPrayer?.name, heroPrayers.length]);

    const selectedHero = heroPrayers[selectedPrayerIndex] ?? heroPrayers[0] ?? null;
    const skyTheme = useMemo(
        () => selectedHero?.theme ?? themeFromPrayerName(nextPrayer?.name ?? currentPrayer),
        [selectedHero?.theme, nextPrayer?.name, currentPrayer],
    );

    useEffect(() => {
        if (!embedded) setTheme(skyTheme);
    }, [embedded, skyTheme, setTheme]);

    // A card paints its own sky; the home screen follows the app-wide theme.
    const shownTheme = embedded ? skyTheme : theme;
    const fg = textColorForTheme(shownTheme);
    const fgMuted = mutedTextForTheme(shownTheme);

    const [isRamadan, setIsRamadan] = useState(false);
    useEffect(() => {
        if (!embedded || !mosque) return;
        let isActive = true;
        isDateInRamadanPeriod(mosque.slug, selectedDate)
            .then((value) => { if (isActive) setIsRamadan(value); })
            .catch(() => { if (isActive) setIsRamadan(false); });
        return () => { isActive = false; };
    }, [embedded, mosque, selectedDate]);
    const countdownClock = useMemo(() => {
        if (!countdown) return null;
        const pad = (n: number) => n.toString().padStart(2, "0");
        return countdown.hours > 0
            ? `-${countdown.hours}:${pad(countdown.minutes)}:${pad(countdown.seconds)}`
            : `-${countdown.minutes}:${pad(countdown.seconds)}`;
    }, [countdown]);

    const countdownLabel = useMemo(() => {
        if (!nextPrayer) return null;
        if (isJummahCountdown) return "Khutbah in";
        if (isIqamahCountdown) return `Iqamah of ${nextPrayer.name}`;
        return `Adhan of ${nextPrayer.name}`;
    }, [nextPrayer, isIqamahCountdown, isJummahCountdown]);

    if (!mosque) {
        return (
            <div className="relative isolate flex h-full w-full min-h-[calc(100dvh-var(--nav-space,0px))] flex-col font-sans" style={{ color: fg }}>
                <div className="flex flex-1 items-center justify-center px-4 text-center" style={{ color: fgMuted }}>
                    Loading mosque prayer times...
                </div>
            </div>
        );
    }

    const handlePrevDay = () => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() - 1);
        setSelectedDate(d);
        setShowHeroCountdown(false);
    };

    const handleNextDay = () => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + 1);
        setSelectedDate(d);
        setShowHeroCountdown(false);
    };

    return (
        <div
            className={`relative isolate w-full ${embedded ? "overflow-hidden rounded-[2rem]" : "min-h-[calc(100dvh-var(--nav-space,0px))]"}`}
            style={embedded ? { background: MASJIDLY_MODERN_SKIES[shownTheme].sky } : undefined}
        >
            {embedded ? null : (
                <h1 className="sr-only">
                    UK mosque prayer times - adhan and iqamah in Sheffield and other cities
                </h1>
            )}
            <MasjidlyHomeHero
                fg={fg}
                fgMuted={fgMuted}
                skyTheme={shownTheme}
                embedded={embedded}
                gregorianDate={formatDateForDisplay(selectedDate)}
                hijriDate={hijriDate || getHijriDateCompact(selectedDate)}
                onPrevDay={handlePrevDay}
                onNextDay={handleNextDay}
                prayers={heroPrayers}
                selectedIndex={Math.min(selectedPrayerIndex, Math.max(heroPrayers.length - 1, 0))}
                onSelectPrayer={(index) => {
                    setSelectedPrayerIndex(index);
                    setShowHeroCountdown(false);
                }}
                showCountdown={isToday && showHeroCountdown}
                onToggleCountdown={() => {
                    if (!isToday) return;
                    setShowHeroCountdown((v) => !v);
                }}
                countdownLabel={countdownLabel}
                countdownClock={countdownClock}
                isToday={isToday}
                selectedDate={selectedDate.toISOString().slice(0, 10)}
                onDateChange={(value) => {
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
                    const date = new Date(`${value}T12:00:00Z`);
                    if (Number.isNaN(date.getTime())) return;
                    setSelectedDate(date);
                    setShowHeroCountdown(false);
                }}
                onToday={() => {
                    const { year, month, day } = getDateInSheffield(new Date());
                    setSelectedDate(new Date(Date.UTC(year, month - 1, day, 12)));
                }}
                showIqamahTime={showIqamahTime}
                formatTime={formatTime}
                qiblaRotation={
                    showQibla && compass.heading !== null
                        ? qiblaBearing(mosque.lat, mosque.lng) - compass.heading
                        : null
                }
                onEnableQibla={compass.needsPermission ? compass.requestPermission : undefined}
                notice={
                    isUnavailable ? (
                        <p className="text-sm">
                            No times published for this day.{" "}
                            <a
                                className="font-semibold"
                                href={`mailto:mikhailspeaks@gmail.com?subject=${encodeURIComponent(`Missing prayer times: ${mosque.name}`)}`}
                            >
                                Request them
                            </a>
                        </p>
                    ) : null
                }
                tabs={
                    embedded ? (
                        <div className="flex w-full flex-col items-center gap-3 text-center">
                            {/* On Fridays the J letter already shows Jumu'ah. */}
                            {jummahSummaryTime && !isFridaySelected ? (
                                <p>Jumu&apos;ah {splitIqamahTimes(jummahSummaryTime).map(formatTime).join(" and ")}</p>
                            ) : null}
                            {isRamadan ? (
                                <Link
                                    href={`/mosques/${mosque.slug}/ramadan-timetable`}
                                    className="liquid-glass inline-flex min-h-11 items-center rounded-full px-5"
                                >
                                    View Ramadan timetable
                                </Link>
                            ) : null}
                        </div>
                    ) : isHydrated ? (
                        <MosqueTabs
                            mosques={mosques}
                            selected={mosque}
                            onSelect={setSelectedMosque}
                            color={fg}
                            inverse={MASJIDLY_MODERN_SKIES[shownTheme].lightForeground ? "#111111" : "#FFFFFF"}
                        />
                    ) : null
                }
            />
        </div>
    );
}
