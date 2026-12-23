import { useEffect, useRef } from 'react';
import { useScene } from '../context/SceneContext';

/**
 * useDocumentMeta — Dynamic Meta Tags & Virtual Routing (History API)
 */

const ROOM_META = {
    null: {
        path: '/',
        title: 'Rishabh Verma — Full-Stack & AI Systems Architect',
        description: 'Interactive 3D sketchbook portfolio of Rishabh Verma — 10 Patent Filings, 5x Hackathon Podiums, Multi-LLM Platforms & Real-Time 3D Web Engineering.',
    },
    about: {
        path: '/about',
        title: 'About — Rishabh Verma 3D Portfolio',
        description: 'Learn about Rishabh Verma — B.E. CSE at Chandigarh University, 10 deep-tech patent filings, and 5x hackathon podium winner.',
    },
    gallery: {
        path: '/gallery',
        title: 'Gallery & Featured Work — Rishabh Verma',
        description: 'Explore flagship projects by Rishabh Verma: Bharat Intelligence, CapAble Platform, CogniFlow AI, Aether Orbital, and MailIQ Triage.',
    },
    studio: {
        path: '/studio',
        title: 'The Studio — Rishabh Verma',
        description: 'Explore Rishabh Verma\'s interactive 3D studio showcasing hackathon wins, multi-LLM systems, and patent R&D.',
    },
    contact: {
        path: '/contact',
        title: 'Contact — Rishabh Verma',
        description: 'Get in touch with Rishabh Verma for AI systems engineering, full-stack builds, or research collaborations.',
    },
};

// Map URL paths back to room IDs for deep linking
const PATH_TO_ROOM = {
    '/': null,
    '/about': 'about',
    '/gallery': 'gallery',
    '/studio': 'studio',
    '/contact': 'contact',
};

export function getInitialRoomFromUrl() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    return PATH_TO_ROOM[path] !== undefined ? PATH_TO_ROOM[path] : null;
}

export function useDocumentMeta() {
    const { currentRoom, teleportTo, hasEntered } = useScene();
    const isHandlingPopState = useRef(false);
    const lastPushedRoom = useRef(undefined); // Track what we last pushed to avoid duplicates

    // Update document meta and URL when room changes
    useEffect(() => {
        const roomKey = currentRoom === null ? 'null' : currentRoom;
        const meta = ROOM_META[roomKey] || ROOM_META['null'];

        // Update the page title
        document.title = meta.title;

        // Update meta description
        const descTag = document.querySelector('meta[name="description"]');
        if (descTag) {
            descTag.setAttribute('content', meta.description);
        }

        // Update OG meta tags
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute('content', meta.title);

        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc) ogDesc.setAttribute('content', meta.description);

        const ogUrl = document.querySelector('meta[property="og:url"]');
        if (ogUrl) ogUrl.setAttribute('content', `https://rishabh-verma-portfolio-three.vercel.app/world${meta.path === '/' ? '/' : meta.path}`);

        // Update canonical link
        const canonicalTag = document.querySelector('link[rel="canonical"]');
        if (canonicalTag) {
            canonicalTag.setAttribute('href', `https://rishabh-verma-portfolio-three.vercel.app/world${meta.path === '/' ? '/' : meta.path}`);
        }

        // Skip history mutation when embedded inside the parent portfolio iframe
        const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
        if (!isEmbedded && !isHandlingPopState.current && lastPushedRoom.current !== currentRoom) {
            const worldPath = meta.path === '/' ? '/world/' : `/world${meta.path}`;
            if (lastPushedRoom.current === undefined) {
                window.history.replaceState({ room: currentRoom }, '', worldPath);
            } else {
                window.history.pushState({ room: currentRoom }, '', worldPath);
            }
            lastPushedRoom.current = currentRoom;
        }
        isHandlingPopState.current = false;
    }, [currentRoom]);

    // Handle browser back/forward buttons
    useEffect(() => {
        const handlePopState = (e) => {
            const room = e.state ? e.state.room : null;
            if (room !== undefined) {
                isHandlingPopState.current = true;
                lastPushedRoom.current = room;
                teleportTo(room);
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [teleportTo]);
}
