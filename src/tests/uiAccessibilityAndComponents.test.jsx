import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ItemCard } from '../components/items/ItemCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { RecoveryTimeline } from '../components/dashboard/RecoveryTimeline';

const authState = {
  isAuthenticated: false,
  isAdmin: false,
  user: null,
  logout: () => {},
};

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => authState,
}));

describe('UI Accessibility, Layout Guards & Component Rendering', () => {
  it('renders skip link, main landmark, and hides Explore Items link for guests', () => {
    authState.isAuthenticated = false;
    authState.user = null;

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PublicLayout />
      </MemoryRouter>
    );

    const primaryNav = html.match(/<nav aria-label="Primary"[\s\S]*?<\/nav>/)?.[0] || '';

    expect(html).toContain('href="#main-content"');
    expect(html).toContain('Skip to main content');
    expect(html).toContain('<main id="main-content" tabindex="-1"');
    expect(html).toContain('aria-label="Primary"');
    expect(html).toContain('aria-controls="mobile-primary-nav"');
    expect(primaryNav).not.toContain('href="/explore"');
  });

  it('reveals Explore Items link in Navbar when authenticated', () => {
    authState.isAuthenticated = true;
    authState.user = { id: 'usr-1', fullName: 'Madhan' };

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PublicLayout />
      </MemoryRouter>
    );

    expect(html).toContain('href="/explore"');
    expect(html).toContain('href="/dashboard"');
  });

  it('renders ItemCard with lazy loading and never leaks privateDetails in grid or list view', () => {
    const item = {
      id: 'item-123',
      type: 'found',
      name: 'Silver Laptop Sleeve',
      category: 'Electronics',
      location: 'Central Library, Floor 2',
      dateTime: '2026-12-08T14:00:00Z',
      imageUrl: '/images/items/laptop.svg',
      privateDetails: 'SECRET_STICKER_CODE_991',
    };

    const gridHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ItemCard item={item} view="grid" />
      </MemoryRouter>
    );
    const listHtml = renderToStaticMarkup(
      <MemoryRouter>
        <ItemCard item={item} view="list" />
      </MemoryRouter>
    );

    for (const html of [gridHtml, listHtml]) {
      expect(html).toContain('<article');
      expect(html).toContain('loading="lazy"');
      expect(html).toContain('decoding="async"');
      expect(html).toContain('alt="Silver Laptop Sleeve"');
      expect(html).not.toContain('SECRET_STICKER_CODE_991');
    }
  });

  it('renders accessible StatusBadge states, EmptyState, and ErrorBoundary children', () => {
    const badgeHtml = renderToStaticMarkup(
      <div>
        <StatusBadge status="owner_confirmed" />
        <StatusBadge status="finder_verified" />
        <StatusBadge status="returned" />
      </div>
    );
    expect(badgeHtml).toContain('Claimed by Owner');
    expect(badgeHtml).toContain('Finder Verified');
    expect(badgeHtml).toContain('Completed');

    const emptyHtml = renderToStaticMarkup(
      <EmptyState title="No matches yet" description="Submit a report to scan candidates." />
    );
    expect(emptyHtml).toContain('No matches yet');
    expect(emptyHtml).toContain('Submit a report to scan candidates.');

    const boundary = new ErrorBoundary({ children: <span>Healthy App</span> });
    expect(renderToStaticMarkup(boundary.render())).toContain('Healthy App');

    boundary.state = { hasError: true };
    const fallbackHtml = renderToStaticMarkup(boundary.render());
    expect(fallbackHtml).toContain('role="alert"');
    expect(fallbackHtml).toContain('Something went wrong');

    const timelineHtml = renderToStaticMarkup(
      <RecoveryTimeline currentStage={3} stageDates={{ reported: '2026-12-08T10:00:00Z' }} />
    );
    expect(timelineHtml).not.toContain('Pending');
  });
});
