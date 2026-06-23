import FerrofluidBackground from '@/components/FerrofluidBackground';

export default function Home() {
  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <FerrofluidBackground />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Your page content goes here */}
      </div>
    </div>
  );
}
