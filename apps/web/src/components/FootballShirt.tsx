import { useId } from "react";

type FootballShirtProps = {
    primary: string;
    secondary: string;
    tertiary: string;
    goalkeeper?: boolean;
};

export default function FootballShirt({
    primary,
    secondary,
    tertiary,
    goalkeeper = false,
}: FootballShirtProps) {

    const clipId = useId();

    const shirtPath = `
        M26 8
        L5 19
        L14 38
        L24 32
        V72
        H56
        V32
        L66 38
        L75 19
        L54 8
        Q40 23 26 8Z
    `;

    const mainColor = goalkeeper
        ? "#eab308"
        : primary;

    return (
        <svg
            viewBox="0 0 80 80"
            className="h-16 w-16 drop-shadow-lg"
            aria-hidden="true"
        >

            <defs>
                <clipPath id={clipId}>
                    <path d={shirtPath} />
                </clipPath>
            </defs>

            {/* Main shirt */}

            <path
                d={shirtPath}
                fill={mainColor}
            />

            {/* Vertical stripes */}

            {!goalkeeper && (

                <g clipPath={`url(#${clipId})`}>

                    <rect
                        x="24"
                        y="0"
                        width="7"
                        height="80"
                        fill={secondary}
                    />

                    <rect
                        x="38"
                        y="0"
                        width="7"
                        height="80"
                        fill={secondary}
                    />

                    <rect
                        x="52"
                        y="0"
                        width="7"
                        height="80"
                        fill={secondary}
                    />

                </g>

            )}

            {/* Shirt outline */}

            <path
                d={shirtPath}
                fill="none"
                stroke={tertiary}
                strokeWidth="1.2"
            />

        </svg>
    );
}