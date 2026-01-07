import { Box } from '@mui/material';
import React, { useState } from 'react';
import Carousel from 'react-material-ui-carousel';

import Tenant1stStep from '../../../../assets/Tenant1stStep.svg';
import Tenant2ndStep from '../../../../assets/Tenant2ndStep.svg';
import TenantArea from '../../../../assets/TenantArea.svg';

interface SliderItem {
  image: string;
  title: string;
  description: string;
}

const sliderData: SliderItem[] = [
  {
    image: Tenant1stStep,
    title: 'Rostering Platform Built for Your Business',
    description:
      'One central platform for all your rostering needs. Set up your business details, organise locations, and manage Area roles—all in one place, built for ease and efficiency.',
  },
  {
    image: Tenant2ndStep,
    title: 'Set up Locations & Areas',
    description:
      'Define and manage all your business locations. Add addresses, edit details, or remove outdated locations. Use location-specific settings for streamlined management.',
  },
  {
    image: TenantArea,
    title: 'Set-Up Areas',
    description:
      'Define specific areas within each business location to better organise your operations and streamline workforce management. Assign staff to relevant areas, ensuring accurate scheduling and reporting.',
  },
];

const Slider: React.FC = () => {
  const [showImages, setShowImages] = useState(false);

  return (
    <div className="side-advertise">
      <button
        onClick={() => setShowImages((prev) => !prev)}
        className={`${showImages ? 'active' : ''} side-advertise-btn`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 14C3.134 14 0 10.866 0 7C0 3.134 3.134 0 7 0C10.866 0 14 3.134 14 7C14 10.866 10.866 14 7 14ZM7 12.6C10.0928 12.6 12.6 10.0928 12.6 7C12.6 3.9072 10.0928 1.4 7 1.4C3.9072 1.4 1.4 3.9072 1.4 7C1.4 10.0928 3.9072 12.6 7 12.6ZM6.3 9.1H7.7V10.5H6.3V9.1ZM7.7 7.94857V8.4H6.3V7.35C6.3 6.96339 6.61339 6.65 7 6.65C7.57988 6.65 8.05 6.17988 8.05 5.6C8.05 5.0201 7.57988 4.55 7 4.55C6.49061 4.55 6.06592 4.91276 5.97016 5.39404L4.59712 5.11942C4.82046 3.99643 5.8114 3.15 7 3.15C8.3531 3.15 9.45 4.2469 9.45 5.6C9.45 6.70985 8.71199 7.64736 7.7 7.94857Z"
            fill="white"
          />
        </svg>
      </button>
      <div
        className={`${showImages ? 'show-imagesbar' : ''} side-advertise-slider`}
      >
        <Carousel
          animation="slide"
          interval={15000}
          autoPlay={true}
          height={430}
          navButtonsAlwaysInvisible
          indicators={true}
        >
          {sliderData.map((item, index) => (
            <Box key={index} sx={{ textAlign: 'center', padding: '20px' }}>
              <img
                src={item.image}
                alt={item.title}
                className="size-6/6"
                style={{ maxWidth: '100%', height: 'auto', margin: '0 auto' }}
              />
              <h5 className="advertise-title">{item.title}</h5>
              <p className="advertise-content">{item.description}</p>
            </Box>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default Slider;
