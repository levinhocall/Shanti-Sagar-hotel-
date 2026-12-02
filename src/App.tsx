import { MotionConfig, LayoutGroup } from 'motion/react';
import { useState } from 'react';
import { RestaurantArrival } from './arrival/RestaurantArrival';
import { GALLERY_ITEMS } from './data/restaurantData';
import { Navigation } from './components/Navigation';
import { ImmersiveStage } from './components/ImmersiveStage';
import { CinematicHero } from './components/CinematicHero';
import { RestaurantStory } from './components/RestaurantStory';
import { TableExperience } from './components/TableExperience';
import { FoodCinematicScroll } from './components/FoodCinematicScroll';
import { DeliveryMenu } from './components/DeliveryMenu';
import { FoodExplorer } from './components/FoodExplorer';
import { DiningFacilities } from './components/DiningFacilities';
import { GalleryLightbox } from './components/GalleryLightbox';
import { ReviewsAndRatings } from './components/ReviewsAndRatings';
import { LocationAndContact } from './components/LocationAndContact';
import { Footer } from './components/Footer';
import { ExplorerDialog } from './components/ExplorerDialog';
import { isLocalPuppetRigTest, PuppetPreview } from './components/puppet/PuppetExperience';
import { useExplorer } from './hooks/use-explorer';

export default function App() {
  const explorer = useExplorer();
  const [gallerySet, setGallerySet] = useState<typeof GALLERY_ITEMS>(GALLERY_ITEMS);
  const rigTest = isLocalPuppetRigTest();
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: .5, ease: [.22, 1, .36, 1] }}>
      <LayoutGroup id="shanti-sagar">
        <a className="skip-link" href="#main">Skip to content</a>
        {!rigTest && <ImmersiveStage />}
        <main id="main" tabIndex={-1} data-design-version="immersive-3d">
          <RestaurantArrival />
          <Navigation />
          <CinematicHero />
          <FoodCinematicScroll />
          <FoodExplorer open={explorer.open} />
          <TableExperience />
          <DeliveryMenu />
          <RestaurantStory />
          <DiningFacilities />
          <GalleryLightbox open={(panel, trigger, items) => { setGallerySet(items); explorer.open(panel, trigger); }} />
          <ReviewsAndRatings />
          <LocationAndContact />
        </main>
        <Footer />
        {rigTest && <PuppetPreview />}
        <ExplorerDialog panel={explorer.panel} onClose={explorer.close} onChange={explorer.change} onExit={explorer.restore} galleryItems={gallerySet} />
      </LayoutGroup>
    </MotionConfig>
  );
}
