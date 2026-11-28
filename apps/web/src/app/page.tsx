import HeroSection from "@/components/home/HeroSection";
import QuickNavigation from "@/components/home/QuickNavigation";

export default function HomePage() {

    return (
        <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 md:px-6">

            <HeroSection />

            <QuickNavigation />

        </main>
    );
}