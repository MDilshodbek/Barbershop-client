import { ReactNode, useEffect, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import useDeviceDetect from '../../hooks/useDeviceDetect';

/** SHOP INFO (feature bar under the hero) — change the shop's details here **/
const SHOP_TIME_ZONE = 'America/Los_Angeles';
const SHOP_OPEN_HOUR = 9; // 9:00 AM, shop time
const SHOP_CLOSE_HOUR = 19; // 7:00 PM, shop time
const SHOP_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=California%2C%20USA';

// Comment: is the shop open right now, judged by the SHOP's clock (not the visitor's)
const isShopOpenNow = (): boolean => {
	const hourText = new Intl.DateTimeFormat('en-US', { timeZone: SHOP_TIME_ZONE, hour: 'numeric', hourCycle: 'h23' }).format(
		new Date(),
	);
	const hour = Number(hourText) % 24;
	return hour >= SHOP_OPEN_HOUR && hour < SHOP_CLOSE_HOUR;
};

type ShopFeature = {
	key: string;
	icon: typeof StarRoundedIcon;
	title: string;
	desc: string;
	href?: string; // internal route (next/link)
	externalHref?: string; // opens in a new tab
	arrow?: boolean;
	showStatus?: boolean;
};

const FEATURES: ShopFeature[] = [
	{ key: 'location', icon: PlaceOutlinedIcon, title: 'California, USA', desc: 'Visit our studio', externalHref: SHOP_MAPS_URL },
	{ key: 'hours', icon: AccessTimeRoundedIcon, title: '9:00 AM – 7:00 PM', desc: 'Open every day', showStatus: true },
	{ key: 'community', icon: GroupsOutlinedIcon, title: 'Explore Community', desc: 'Styles, tips & stories', href: '/community', arrow: true },
	{ key: 'service', icon: StarRoundedIcon, title: 'Premium Service', desc: 'Top quality care', href: '/service' },
];

const HeaderHero = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const isMobile = device === 'mobile';
	// Comment: null until mounted, so the server HTML and the first client render match (no hydration mismatch)
	const [openNow, setOpenNow] = useState<boolean | null>(null);

	useEffect(() => {
		const update = () => setOpenNow(isShopOpenNow());
		update();
		const timer = setInterval(update, 60 * 1000);
		return () => clearInterval(timer);
	}, []);

	return (
		<Stack className={`hero ${isMobile ? 'hero--mobile' : ''}`}>
			{/* Comment: divider shapes (desktop only). All layers share one box that reaches 25% past the
          photo area to the left. Back to front: pale sage ribbon -> dark green band -> photo -> cream panel.
          The cream panel is the front layer: its curved right edge overlaps the photo and casts a soft shadow. */}
			<svg className="hero-defs" width="0" height="0" aria-hidden="true" focusable="false">
				<defs>
					<clipPath id="hero-clip-panel" clipPathUnits="objectBoundingBox">
						{/* Comment: right side is a half-oval (SVG arc "A rx,ry rotation large-arc,sweep x,y"):
						    from the top point (0.202, 0) to the bottom point (0.2, 1), bulging right by rx = 0.053
						    at mid-height. Change rx to make the oval fuller or flatter. */}
						<path d="M 0 0 H 0.202 A 0.053 0.5 0 0 1 0.2 1 H 0 Z" />
					</clipPath>
					{/* Comment: the mirror of the panel: everything RIGHT of the same oval.
					    Used only to cast the inner edge shadow; keep its arc identical to hero-clip-panel. */}
					<clipPath id="hero-clip-panel-outside" clipPathUnits="objectBoundingBox">
						<path d="M 0.202 0 A 0.053 0.5 0 0 1 0.2 1 H 1 V 0 Z" />
					</clipPath>
				</defs>
			</svg>

			<Box className="hero-media">
				<Box className="hero-media-sage" />
				<Box className="hero-media-shape" />
				<Box className="hero-media-photo">
					<img src="/img/bg16.png" alt={t('Expert Barbers') as string} />
				</Box>
				<Box className="hero-media-panel">
					<Box className="hero-media-panel-fill" />
				</Box>
				{/* Comment: gradient inner shadow along the oval, fading LEFT into the cream panel */}
				<Box className="hero-media-edge" aria-hidden="true">
					<Box className="hero-media-edge-fill" />
				</Box>
			</Box>

			<Stack className="hero-inner">
				<Stack className="hero-copy">
					<Box className="hero-eyebrow hero-anim" style={{ animationDelay: '0.05s' }}>
						<span>{t('Modern • Professional • Stylish')}</span>
						<i className="hero-eyebrow-line" />
					</Box>

					<h1 className="hero-title hero-anim" style={{ animationDelay: '0.15s' }}>
						{t('Curating Signature Aesthetics for')} <em>{t('Modern Gentlemen')}</em>
					</h1>

					<p className="hero-subtitle hero-anim" style={{ animationDelay: '0.25s' }}>
						{t('Experience premium grooming services with expert barbers and modern style.')}
					</p>

					<Box className="hero-actions hero-anim" style={{ animationDelay: '0.35s' }}>
						<Link href="/appointment" className="hero-cta">
							<CalendarMonthOutlinedIcon className="hero-cta-icon" />
							<span>{t('Book an appointment')}</span>
							<ArrowForwardRoundedIcon className="hero-cta-arrow" />
						</Link>
					</Box>
				</Stack>
			</Stack>

			<Box className="hero-features">
				{FEATURES.map(({ key, icon: Icon, title, desc, href, externalHref, arrow, showStatus }, i) => {
					const content: ReactNode = (
						<>
							<Box className="hero-feature-icon">
								<Icon />
							</Box>
							<Box className="hero-feature-text">
								<h3>
									{t(title)}
									{arrow && <ArrowForwardRoundedIcon className="hero-feature-arrow" aria-hidden="true" />}
								</h3>
								<p>
									{t(desc)}
									{showStatus && openNow !== null && (
										<span className={`hero-feature-status ${openNow ? 'is-open' : 'is-closed'}`}>
											<i aria-hidden="true" />
											{openNow ? t('Open now') : t('Closed now')}
										</span>
									)}
								</p>
							</Box>
						</>
					);
					const className = `hero-feature hero-anim${href || externalHref ? ' hero-feature--link' : ''}`;
					const style = { animationDelay: `${0.55 + i * 0.08}s` };

					// Comment: clickable items are real links (keyboard focusable, visible focus ring)
					if (externalHref) {
						return (
							<a key={key} className={className} style={style} href={externalHref} target="_blank" rel="noopener noreferrer">
								{content}
							</a>
						);
					}
					if (href) {
						return (
							<Link key={key} className={className} style={style} href={href}>
								{content}
							</Link>
						);
					}
					return (
						<Box key={key} className={className} style={style}>
							{content}
						</Box>
					);
				})}
			</Box>
		</Stack>
	);
};

export default HeaderHero;
