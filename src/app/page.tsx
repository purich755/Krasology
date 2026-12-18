import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Fan from '@/components/Fan';
import Layers from '@/components/Layers';
import Kraso from '@/components/Kraso';
import Pricing from '@/components/Pricing';
import Masters from '@/components/Masters';
import Details from '@/components/Details';
import Studios from '@/components/Studios';
import Footer from '@/components/Footer';
import SmoothScroll from '@/components/SmoothScroll';
import Later from '@/components/Later';

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Later><Fan /></Later>
        <Later><Layers /></Later>
        <Later cv><Kraso /></Later>
        <Later cv><Pricing /></Later>
        <Later cv><Masters /></Later>
        <Later cv><Details /></Later>
        <Later cv><Studios /></Later>
      </main>
      <Footer />
    </>
  );
}
