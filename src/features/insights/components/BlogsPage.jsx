'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react';
import { blogService, normalizeBlogDetail } from '../../../services/blog.service';
import { BlogCard } from './BlogCard';
import { AppBar, Footer, Modals } from '../../../shared';
import { Pagination } from '../../../shared/components/Pagination';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import rawBlogsHero from '../../../assets/blogs_hero.webp';

const blogsHero =
  rawBlogsHero && typeof rawBlogsHero === 'object' && rawBlogsHero.src
    ? rawBlogsHero.src
    : rawBlogsHero;

export function BlogsPage({
  initialBlogs = [],
  initialPagination = undefined,
  initialLookups = null,
  h1 = 'Umrah Guides & Travel Tips',
  heroIntro = 'Everything here comes from questions our own clients actually ask us, visa rules that changed last season, Nusuk booking steps that confuse people, or which airport transfer makes sense for a tight schedule. Pick a topic below to read the full guide.',
}) {
  const router = useRouter();

  // Normalize initial blogs
  const [blogs, setBlogs] = useState(() =>
    initialBlogs.map((b) => (b.sections ? b : normalizeBlogDetail(b))).filter(Boolean),
  );
  const [pagination, setPagination] = useState(
    initialPagination || {
      current_page: 1,
      per_page: 12,
      total_pages: 1,
      total_records: initialBlogs.length,
      nextPage: null,
      has_more: false,
    },
  );

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 800);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const debouncedCategory = useDebounce(selectedCategory, 800);
  const [isLoading, setIsLoading] = useState(false);
  const [isPageChanging, setIsPageChanging] = useState(false);
  const resultsHeadRef = useRef(null);
  const [isContactOpen, setIsContactOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Build categories list from lookups or fallback
  const categoriesList = React.useMemo(() => {
    if (initialLookups?.categories && Array.isArray(initialLookups.categories)) {
      const allCount = initialLookups.all_categories_count ?? blogs.length;
      return [
        { id: 'all', label: 'All Categories', count: allCount },
        ...initialLookups.categories.map((cat) => ({
          id: cat.value,
          label: cat.label,
          count: cat.blogs_count,
        })),
      ];
    }
    return [
      { id: 'all', label: 'All Categories', count: blogs.length },
      { id: 'umrah', label: 'Umrah Guide', count: 1 },
      { id: 'tour', label: 'Tour Guide', count: 0 },
      { id: 'visa', label: 'Visa Guide', count: 0 },
      { id: 'hotel', label: 'Hotel Guide', count: 1 },
    ];
  }, [initialLookups, blogs.length]);

  // Build API filters payload
  const buildApiFilters = (page = 1) => {
    const filters = {};
    if (debouncedSearch.trim()) filters.search = debouncedSearch.trim();
    if (debouncedCategory !== 'all') filters.category = debouncedCategory;
    filters.nextPage = page;
    filters.perPage = 12;
    return filters;
  };

  // Skip initial mount fetch if SSR data is present
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    let active = true;
    setIsLoading(true);

    blogService
      .getBlogsPaginated(buildApiFilters(1))
      .then((res) => {
        if (!active) return;
        const normalized = res.blogs.map((b) => (b.sections ? b : normalizeBlogDetail(b))).filter(Boolean);
        setBlogs(normalized);
        setPagination(res.pagination);
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, debouncedCategory]);

  const handlePageChange = async (targetPage) => {
    const curr = Number(pagination?.current_page || 1);
    const total = Number(pagination?.total_pages || 1);
    if (
      targetPage === curr ||
      targetPage < 1 ||
      targetPage > total ||
      isLoading ||
      isPageChanging
    ) {
      return;
    }

    setIsPageChanging(true);

    try {
      const res = await blogService.getBlogsPaginated(buildApiFilters(targetPage));
      const normalized = res.blogs.map((b) => (b.sections ? b : normalizeBlogDetail(b))).filter(Boolean);
      setBlogs(normalized);
      setPagination(res.pagination);

      if (resultsHeadRef.current) {
        resultsHeadRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      // ignore
    } finally {
      setIsPageChanging(false);
    }
  };

  const totalCount = Number(pagination?.total_records ?? blogs.length);
  const currentPage = Number(pagination?.current_page || 1);
  const totalPages = Number(pagination?.total_pages || 1);
  const perPage = Number(pagination?.per_page || 12);
  const startIndex = totalCount > 0 ? (currentPage - 1) * perPage + 1 : 0;
  const endIndex = Math.min(currentPage * perPage, totalCount);

  return (
    <div className="blogs-page-root">
      {/* 1. Header Bar & Floating Navbar */}
      <AppBar
        onOpenContact={() => setIsContactOpen(true)}
        heroContent={
          <section className="blogs-hero-banner">
            <img src={blogsHero} alt="Blogs" className="blogs-hero-img" />
            <div className="blogs-hero-overlay" />
            <div className="blogs-hero-content">
              <h1 className="blogs-hero-title">{h1}</h1>
              <p className="tr-hero-intro">{heroIntro}</p>
            </div>
          </section>
        }
      />

      {/* 2. Breadcrumb Navigation */}
      <div className="blogs-breadcrumb-wrap">
        <div className="blogs-container">
          <button
            type="button"
            className="blogs-breadcrumb-btn"
            onClick={() => router.push('/')}
            id="blogs-home-btn"
          >
            <ArrowLeft size={13} />
            <span>Home</span>
          </button>
        </div>
      </div>

      {/* 3. Main 2-Column Layout */}
      <div className="blogs-container blogs-main-grid">
        {/* Left Column: Filter Sidebar */}
        <aside className="blogs-sidebar">
          {/* Filter Card */}
          <div className="blogs-filter-card">
            <div className="blogs-filter-header">
              <SlidersHorizontal size={14} className="blogs-filter-icon" />
              <span className="blogs-filter-title">Filter By</span>
            </div>

            {/* Search Input */}
            <div className="blogs-search-wrap">
              <Search size={14} className="blogs-search-icon" />
              <input
                type="text"
                placeholder="Search blogs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="blogs-search-input"
                id="blogs-search-input"
              />
            </div>

            {/* Categories Section */}
            <div className="blogs-cat-section">
              <div className="blogs-cat-header">
                <span className="blogs-cat-title">CATEGORIES</span>
              </div>

              <div className="blogs-cat-list">
                {categoriesList.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`blogs-cat-item ${isSelected ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat.id)}
                      id={`filter-cat-${cat.id}`}
                    >
                      <div className="blogs-cat-left">
                        <span className={`blogs-radio-circle ${isSelected ? 'active' : ''}`}>
                          {isSelected && <span className="blogs-radio-dot" />}
                        </span>
                        <span className={`blogs-cat-label ${isSelected ? 'active' : ''}`}>
                          {cat.label}
                        </span>
                      </div>
                      <span className="blogs-cat-count">{cat.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Custom Group Booking Card */}
          <div className="blogs-group-booking-card">
            <div className="blogs-group-head">
              <span className="blogs-group-crown">👑</span>
              <span className="blogs-group-tag">CUSTOM GROUP BOOKING</span>
            </div>
            <p className="blogs-group-desc">
              Need 5+ rooms, VIP Haramain high-speed train connections, or presidential suites in Makkah?
            </p>
            <button
              type="button"
              className="blogs-group-btn"
              onClick={() => setIsContactOpen(true)}
              id="blogs-contact-us-btn"
            >
              Contact us
            </button>
          </div>
        </aside>

        {/* Right Column: Blog Grid */}
        <main className="blogs-content">
          {/* Top Header Card */}
          <div className="blogs-top-banner" ref={resultsHeadRef}>
            <h2 className="blogs-top-title">Our Latest blogs</h2>
            <p className="blogs-top-sub">
              {totalCount > 0 ? (
                <>
                  Showing {startIndex} – {endIndex} of {totalCount} articles
                  {totalPages > 1 && ` · Page ${currentPage} of ${totalPages}`}
                </>
              ) : (
                `Showing ${blogs.length} articles`
              )}
            </p>
          </div>

          {/* Loading Indicator */}
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
              Loading blog articles...
            </div>
          ) : blogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
              No blog articles found matching your criteria.
            </div>
          ) : (
            <>
              {/* 3-Column Blog Cards Grid */}
              <div
                className="blogs-cards-grid"
                style={
                  isPageChanging
                    ? {
                        opacity: 0.5,
                        pointerEvents: 'none',
                        transition: 'opacity 0.2s ease',
                      }
                    : undefined
                }
              >
                {blogs.map((article) => (
                  <BlogCard
                    key={article.id}
                    article={article}
                    onClick={() => router.push(`/our-blogs/${article.slug || article.id}/`)}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                perPage={perPage}
                isLoading={isPageChanging}
                onPageChange={handlePageChange}
                itemName="articles"
                id="blogs-pagination"
              />
            </>
          )}
        </main>
      </div>

      {/* 4. Contact Modal */}
      <Modals isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />

      {/* 5. Footer */}
      <Footer />
    </div>
  );
}

export default BlogsPage;
