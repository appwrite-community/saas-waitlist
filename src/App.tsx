import { useState, type FormEvent } from 'react';
import { createWaitlistEntry } from './lib/appwrite';

type FormStatus =
    | { kind: 'idle' }
    | { kind: 'submitting' }
    | { kind: 'error'; message: string }
    | { kind: 'success'; tone: 'new' | 'duplicate'; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(name: string, email: string): string | null {
    if (name.trim().length === 0) return 'Please tell us your name.';
    if (name.trim().length > 120) return 'That name is a little too long.';
    if (!EMAIL_RE.test(email.trim())) return "That email doesn't look right.";
    return null;
}

export default function App() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<FormStatus>({ kind: 'idle' });

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (status.kind === 'submitting') return;

        const validationError = validate(name, email);
        if (validationError) {
            setStatus({ kind: 'error', message: validationError });
            return;
        }

        setStatus({ kind: 'submitting' });

        const result = await createWaitlistEntry({
            name: name.trim(),
            email: email.trim().toLowerCase(),
        });

        if (result.ok) {
            setStatus({
                kind: 'success',
                tone: 'new',
                message: "You're in. We'll email you when your seat is ready.",
            });
            return;
        }

        if (result.reason === 'duplicate') {
            setStatus({
                kind: 'success',
                tone: 'duplicate',
                message: result.message,
            });
            return;
        }

        setStatus({ kind: 'error', message: result.message });
    }

    const isSubmitting = status.kind === 'submitting';
    const isDone = status.kind === 'success';

    return (
        <div className="edge-fade relative min-h-full overflow-hidden bg-[color:var(--color-bg)] text-[color:var(--color-text)]">
            {/* Faint ruled-paper grid */}
            <div
                className="pointer-events-none absolute inset-0 grid-paper opacity-60"
                aria-hidden
            />

            {/* Ambient pink speck — off-center, low, far behind the form */}
            <div
                className="pointer-events-none absolute right-[-8%] top-[28%] h-[520px] w-[520px] rounded-full opacity-[0.18] blur-3xl"
                style={{ background: 'var(--color-accent)' }}
                aria-hidden
            />
            {/* A second cooler, far more subtle wash off the left edge for depth */}
            <div
                className="pointer-events-none absolute left-[-12%] bottom-[-10%] h-[420px] w-[420px] rounded-full opacity-[0.10] blur-3xl"
                style={{ background: '#fd366e' }}
                aria-hidden
            />

            <div className="relative mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-6 py-6 sm:px-8 sm:py-8">
                {/* ─── Top bar ─────────────────────────────────────────────── */}
                <header className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Mark />
                        <span className="text-[15px] font-semibold tracking-tight">
                            Stratum
                        </span>
                        <span
                            className="ml-2 hidden h-4 w-px sm:inline-block"
                            style={{ background: 'var(--color-border)' }}
                            aria-hidden
                        />
                        <span className="hidden text-[12px] text-[color:var(--color-text-dim)] sm:inline">
                            Positioning intelligence
                        </span>
                    </div>
                </header>

                {/* ─── Hero split ─────────────────────────────────────────── */}
                <main className="mt-14 grid flex-1 grid-cols-1 items-start gap-14 pb-16 lg:mt-20 lg:grid-cols-12 lg:gap-16">
                    {/* Left: typography + focal asset */}
                    <section className="lg:col-span-7">
                        <MicroLabel delay={0}>Private beta · 200 seats</MicroLabel>

                        <h1
                            className="rise mt-5 text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[56px] md:text-[64px]"
                            style={{ animationDelay: '80ms' }}
                        >
                            Know where
                            <br />
                            you stand.
                        </h1>

                        <p
                            className="rise mt-6 max-w-[480px] text-[17px] leading-[1.6] text-[color:var(--color-text-muted)] sm:text-[18px]"
                            style={{ animationDelay: '160ms' }}
                        >
                            Stratum maps your category, tracks your closest five
                            competitors, and tells your team in plain English
                            what changed and what to do about it. One briefing.
                            Every Monday.
                        </p>

                        {/* Ledger: three-point value list */}
                        <ul
                            className="rise mt-10 grid max-w-[520px] grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-3"
                            style={{ animationDelay: '240ms' }}
                        >
                            <LedgerItem n="01" label="Category map" text="Your five nearest competitors, placed." />
                            <LedgerItem n="02" label="Weekly diff" text="What moved, what it means, in prose." />
                            <LedgerItem n="03" label="Action list" text="Three moves we'd make this week." />
                        </ul>

                    </section>

                    {/* Right: request-access panel */}
                    <aside
                        id="request"
                        className="rise lg:col-span-5 lg:sticky lg:top-10"
                        style={{ animationDelay: '200ms' }}
                    >
                        <div
                            className="inner-hairline relative rounded-2xl border backdrop-blur-xl"
                            style={{
                                borderColor: 'var(--color-border)',
                                background:
                                    'linear-gradient(180deg, rgba(37,37,42,0.92), rgba(37,37,42,0.76))',
                            }}
                        >
                            {/* Panel header */}
                            <div
                                className="flex items-center border-b px-6 pb-4 pt-5"
                                style={{ borderColor: 'var(--color-border-subtle)' }}
                            >
                                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[color:var(--color-text-muted)]">
                                    Request access
                                </span>
                            </div>

                            {/* Panel body */}
                            <div className="px-6 pb-6 pt-5">
                                {isDone ? (
                                    <SuccessPanel
                                        tone={status.tone}
                                        message={status.message}
                                        onReset={() => {
                                            setName('');
                                            setEmail('');
                                            setStatus({ kind: 'idle' });
                                        }}
                                    />
                                ) : (
                                    <form onSubmit={handleSubmit} noValidate>
                                        <div className="flex flex-col gap-4">
                                            <Field
                                                id="name"
                                                label="Name"
                                                value={name}
                                                onChange={setName}
                                                placeholder="Ada Lovelace"
                                                autoComplete="name"
                                                disabled={isSubmitting}
                                            />
                                            <Field
                                                id="email"
                                                label="Work email"
                                                type="email"
                                                value={email}
                                                onChange={setEmail}
                                                placeholder="ada@analytic.co"
                                                autoComplete="email"
                                                disabled={isSubmitting}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="cta group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-[14px] font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--color-bg-elevated)] disabled:cursor-not-allowed disabled:opacity-70"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Spinner />
                                                    <span>Sending</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Request early access</span>
                                                    <span
                                                        aria-hidden
                                                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                                                    >
                                                        →
                                                    </span>
                                                </>
                                            )}
                                        </button>

                                        {status.kind === 'error' && (
                                            <p
                                                role="alert"
                                                className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed"
                                                style={{ color: 'var(--color-accent)' }}
                                            >
                                                <span aria-hidden className="mt-[2px]">!</span>
                                                <span>{status.message}</span>
                                            </p>
                                        )}

                                        <p
                                            className="mt-5 border-t pt-4 text-[12px] text-[color:var(--color-text-dim)]"
                                            style={{ borderColor: 'var(--color-border-subtle)' }}
                                        >
                                            No marketing blasts. One email when your seat opens.
                                        </p>
                                    </form>
                                )}
                            </div>
                        </div>

                    </aside>
                </main>

                <footer
                    className="mt-auto border-t pt-6 text-[12px] text-[color:var(--color-text-dim)]"
                    style={{ borderColor: 'var(--color-border-subtle)' }}
                >
                    © Stratum Labs, Inc.
                </footer>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  Subcomponents                                                              */
/* ─────────────────────────────────────────────────────────────────────────── */

function Mark() {
    return (
        <div
            className="relative flex h-7 w-7 items-center justify-center rounded-[7px]"
            style={{
                background:
                    'linear-gradient(145deg, #ff4880, var(--color-accent-hover))',
                boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 18px -4px rgba(253,54,110,0.55)',
            }}
            aria-hidden
        >
            {/* Three stacked strata */}
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                <path d="M2 10.5 L8 7.5 L14 10.5" stroke="white" strokeOpacity="0.95" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 7.5 L8 4.5 L14 7.5" stroke="white" strokeOpacity="0.7" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 13.5 L8 10.5 L14 13.5" stroke="white" strokeOpacity="0.45" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </div>
    );
}

function MicroLabel({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
    return (
        <span
            className="rise inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[color:var(--color-text-muted)]"
            style={{ animationDelay: `${delay}ms` }}
        >
            <span
                className="h-px w-6"
                style={{ background: 'var(--color-accent)' }}
                aria-hidden
            />
            {children}
        </span>
    );
}

function LedgerItem({ n, label, text }: { n: string; label: string; text: string }) {
    return (
        <li
            className="border-t pt-3"
            style={{ borderColor: 'var(--color-border-subtle)' }}
        >
            <div className="flex items-baseline gap-2">
                <span
                    className="font-mono text-[10px] text-[color:var(--color-text-dim)]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                >
                    {n}
                </span>
                <span className="text-[13px] font-medium text-[color:var(--color-text)]">
                    {label}
                </span>
            </div>
            <p className="mt-1 text-[13px] leading-snug text-[color:var(--color-text-muted)]">
                {text}
            </p>
        </li>
    );
}

function Field({
    id,
    label,
    value,
    onChange,
    placeholder,
    autoComplete,
    type = 'text',
    disabled,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
    autoComplete?: string;
    type?: string;
    disabled?: boolean;
}) {
    return (
        <label htmlFor={id} className="block text-left">
            <span className="mb-1.5 flex items-baseline justify-between">
                <span className="text-[12px] font-medium text-[color:var(--color-text-muted)]">
                    {label}
                </span>
                <span
                    className="font-mono text-[10px] text-[color:var(--color-text-dim)]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                    aria-hidden
                >
                    required
                </span>
            </span>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                disabled={disabled}
                required
                className="field-input w-full rounded-lg border bg-[color:var(--color-bg-subtle)] px-3.5 py-2.5 text-[14px] text-[color:var(--color-text)] placeholder:text-[color:var(--color-text-dim)] disabled:cursor-not-allowed disabled:opacity-60"
                style={{ borderColor: 'var(--color-border)' }}
            />
        </label>
    );
}

function Spinner() {
    return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" aria-hidden>
            <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeOpacity="0.25"
            />
            <path
                d="M21 12a9 9 0 0 0-9-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

function SuccessPanel({
    tone,
    message,
    onReset,
}: {
    tone: 'new' | 'duplicate';
    message: string;
    onReset: () => void;
}) {
    return (
        <div className="py-1 text-left">
            <div className="flex items-start gap-3.5">
                <div
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{
                        background: 'var(--color-accent-tint)',
                        border: '1px solid var(--color-accent-tint-strong)',
                    }}
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ color: 'var(--color-accent)' }}
                        aria-hidden
                    >
                        <path d="M4 12.5 10 18 20 6" />
                    </svg>
                </div>
                <div className="min-w-0 flex-1">
                    <p
                        className="text-[11px] font-medium uppercase tracking-[0.16em]"
                        style={{ color: 'var(--color-accent)' }}
                    >
                        {tone === 'duplicate' ? 'Already on the list' : "You're in"}
                    </p>
                    <p className="mt-2 text-[16px] font-medium leading-snug text-[color:var(--color-text)]">
                        {message}
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[color:var(--color-text-muted)]">
                        We batch invites weekly. Watch your inbox.
                    </p>

                    <button
                        type="button"
                        onClick={onReset}
                        className="mt-4 text-[13px] font-medium text-[color:var(--color-text-muted)] transition-colors hover:text-[color:var(--color-text)]"
                    >
                        Add another teammate →
                    </button>
                </div>
            </div>
        </div>
    );
}
