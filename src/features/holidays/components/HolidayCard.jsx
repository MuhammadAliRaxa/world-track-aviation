'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Star, Clock, Hotel, Ticket, MapPin, IdCard, Check } from 'lucide-react';

const DEFAULT_INCLUSIONS = [
  { icon: 'hotel', label: 'Hotel' },
  { icon: 'visa', label: 'Visa' },
  { icon: 'air', label: 'Air Ticket' },
  { icon: 'transfer', label: 'Pick & Drop' },
  { icon: 'insurance', label: 'Insurance' },
];

function renderInclusionIcon(type) {
  switch (type) {
    case 'hotel':
      return <Hotel size={14} className="inc-svg-icon" strokeWidth={2.2} />;
    case 'visa':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="inc-svg-icon"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <circle cx="12" cy="8.5" r="2.5" />
          <path d="M8 15a4 4 0 0 1 8 0" />
          <line x1="8" y1="18" x2="16" y2="18" />
        </svg>
      );
    case 'air':
      return <Ticket size={14} className="inc-svg-icon" strokeWidth={2.2} />;
    case 'transfer':
      return <MapPin size={14} className="inc-svg-icon" strokeWidth={2.2} />;
    case 'insurance':
      return <IdCard size={14} className="inc-svg-icon" strokeWidth={2.2} />;
    default:
      return <Check size={14} className="inc-svg-icon" strokeWidth={2.2} />;
  }
}

const DEFAULT_HOLIDAY_IMAGE = 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80';

const ALLOWED_IMAGE_HOSTS = new Set([
  'admin.worldtracktravel.com',
  'sample.worldtracktravel.com',
  'images.unsplash.com',
]);

function isAllowedDomain(url) {
  try {
    const parsed = new URL(url, 'https://admin.worldtracktravel.com');
    return ALLOWED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function HolidayCard({ tour, onSelectTour }) {
  const router = useRouter();

  const handleCardClick = () => {
    const rawSlug = tour.slug || tour.seo?.url_slug || tour.id;
    const cleanSlug = String(rawSlug)
      .replace(/^\/?(tours|tour-packages)\//i, '')
      .replace(/^\/+|\/+$/g, '');
    router.push(`/tour-packages/${cleanSlug || tour.id}/`);
  };

  const inclusions = tour.packageIncludes && tour.packageIncludes.length > 0
    ? tour.packageIncludes
    : DEFAULT_INCLUSIONS;

  const row1 = inclusions.slice(0, 3);
  const row2 = inclusions.slice(3);

  const displayTitle = tour.title || tour.name || 'Tour Package';
  const initialImageUrl = tour.image || DEFAULT_HOLIDAY_IMAGE;
  const [imgSrc, setImgSrc] = useState(initialImageUrl);

  useEffect(() => {
    setImgSrc(tour.image || DEFAULT_HOLIDAY_IMAGE);
  }, [tour.image]);

  const rawPrice = tour.pricePKR ?? tour.price;
  const formattedPrice = typeof rawPrice === 'number'
    ? rawPrice.toLocaleString()
    : (rawPrice ? String(rawPrice) : '158,000');

  const canOptimize = isAllowedDomain(imgSrc);

  return (
    <div
      className="holiday-tour-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
    >
      {/* Media Image */}
      <div className="holiday-media-box">
        <Image
          src={imgSrc}
          alt={tour?.imageAltText || displayTitle}
          className="holiday-card-img"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
          quality={85}
          unoptimized={!canOptimize}
          onError={() => {
            setImgSrc(DEFAULT_HOLIDAY_IMAGE);
          }}
        />

        {/* Top-Right Star Rating */}
        <div className="holiday-rating-pill">
          <Star size={11} className="rating-star-icon" fill="#000000" color="#000000" />
          <span className="rating-val">{tour.rating}</span>
          <span className="rating-count">({tour.reviewCount})</span>
        </div>

        {/* Bottom-Left Duration Pill */}
        <div className="holiday-duration-pill">
          <Clock size={12} className="holiday-clock-icon" strokeWidth={2.2} />
          <span>{tour.duration}</span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="holiday-card-body">
        <div className="holiday-location-tag">{tour.location || tour.destination}</div>
        <h3 className="holiday-card-title">{tour.title}</h3>

        {/* Package Includes Box */}
        <div className="holiday-package-includes-wrapper">
          <div className="inclusions-box-title">PACKAGE INCLUDES:</div>
          <div className="holiday-inclusions-box">
            {/* Row 1: Hotel, Visa, Air Ticket */}
            <div className="holiday-inclusions-row">
              {row1.map((inc, idx) => (
                <div key={idx} className="holiday-inclusion-item">
                  {renderInclusionIcon(inc.icon)}
                  <span>{inc.label}</span>
                </div>
              ))}
            </div>

            {/* Row 2: Pick & Drop, Insurance */}
            {row2.length > 0 && (
              <div className="holiday-inclusions-row">
                {row2.map((inc, idx) => (
                  <div key={idx} className="holiday-inclusion-item">
                    {renderInclusionIcon(inc.icon)}
                    <span>{inc.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pricing & View Details Action Row */}
        <div className="holiday-pricing-action-row">
          <div className="holiday-price-col">
            <span className="holiday-price-label">STARTING FROM</span>
            <div className="holiday-price-amount">
              <span className="holiday-price-val">Rs {formattedPrice}</span>
              <span className="per-person-unit">/ person</span>
            </div>
          </div>

          <button
            type="button"
            className="holiday-view-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
          >
            View Details
          </button>
        </div>

        {/* Bottom Multi-color Gradient Accent Bar */}
        <div
          className="holiday-accent-gradient-bar"
          style={tour.accentGradient ? { background: tour.accentGradient } : undefined}
        />
      </div>
    </div>
  );
}

