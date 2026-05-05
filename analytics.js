// DL Technologies Analytics Tracking
class AnalyticsTracker {
    constructor() {
        this.init();
    }

    init() {
        this.trackPageVisit();
        this.trackTimeSpent();
        this.updateActiveUsers();
    }

    // Generate unique user ID
    getUserId() {
        let userId = localStorage.getItem('dl_user_id');
        if (!userId) {
            userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('dl_user_id', userId);
        }
        return userId;
    }

    // Track page visits and unique visitors
    trackPageVisit() {
        const userId = this.getUserId();
        const currentPage = window.location.pathname;
        const now = Date.now();

        // Get existing analytics data
        let analytics = JSON.parse(localStorage.getItem('dl_analytics')) || {
            totalVisitors: new Set(),
            pageViews: 0,
            activeUsers: {},
            pageVisits: {},
            userSessions: {}
        };

        // Convert Set back to array for storage
        if (analytics.totalVisitors instanceof Set) {
            analytics.totalVisitors = Array.from(analytics.totalVisitors);
        }

        // Add user to total visitors if not already there
        if (!analytics.totalVisitors.includes(userId)) {
            analytics.totalVisitors.push(userId);
        }

        // Increment page views
        analytics.pageViews++;

        // Track page-specific visits
        if (!analytics.pageVisits[currentPage]) {
            analytics.pageVisits[currentPage] = 0;
        }
        analytics.pageVisits[currentPage]++;

        // Update user session
        if (!analytics.userSessions[userId]) {
            analytics.userSessions[userId] = {
                firstVisit: now,
                lastVisit: now,
                totalTimeSpent: 0,
                pagesVisited: []
            };
        }

        analytics.userSessions[userId].lastVisit = now;
        if (!analytics.userSessions[userId].pagesVisited.includes(currentPage)) {
            analytics.userSessions[userId].pagesVisited.push(currentPage);
        }

        // Save updated analytics
        localStorage.setItem('dl_analytics', JSON.stringify(analytics));
    }

    // Track time spent on page
    trackTimeSpent() {
        const userId = this.getUserId();
        const pageStartTime = Date.now();
        const currentPage = window.location.pathname;

        // Track when user leaves the page
        window.addEventListener('beforeunload', () => {
            const timeSpent = Date.now() - pageStartTime;
            let analytics = JSON.parse(localStorage.getItem('dl_analytics')) || {
                userSessions: {}
            };

            if (analytics.userSessions[userId]) {
                analytics.userSessions[userId].totalTimeSpent += timeSpent;
            }

            localStorage.setItem('dl_analytics', JSON.stringify(analytics));
        });

        // Also track time spent when visibility changes (tab switching)
        let visibilityStartTime = pageStartTime;
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                visibilityStartTime = Date.now();
            } else {
                const timeSpent = Date.now() - visibilityStartTime;
                let analytics = JSON.parse(localStorage.getItem('dl_analytics')) || {
                    userSessions: {}
                };

                if (analytics.userSessions[userId]) {
                    analytics.userSessions[userId].totalTimeSpent += timeSpent;
                }

                localStorage.setItem('dl_analytics', JSON.stringify(analytics));
            }
        });
    }

    // Update active users (users active in last 30 minutes)
    updateActiveUsers() {
        const userId = this.getUserId();
        const now = Date.now();

        let analytics = JSON.parse(localStorage.getItem('dl_analytics')) || {
            activeUsers: {}
        };

        // Update user's last activity
        analytics.activeUsers[userId] = now;

        // Remove users inactive for more than 30 minutes
        const thirtyMinutesAgo = now - (30 * 60 * 1000);
        Object.keys(analytics.activeUsers).forEach(uid => {
            if (analytics.activeUsers[uid] < thirtyMinutesAgo) {
                delete analytics.activeUsers[uid];
            }
        });

        localStorage.setItem('dl_analytics', JSON.stringify(analytics));
    }

    // Get analytics data for admin dashboard
    static getAnalyticsData() {
        const analytics = JSON.parse(localStorage.getItem('dl_analytics')) || {
            totalVisitors: [],
            pageViews: 0,
            activeUsers: {},
            pageVisits: {},
            userSessions: {}
        };

        const now = Date.now();
        const thirtyMinutesAgo = now - (30 * 60 * 1000);

        // Clean up old active users
        Object.keys(analytics.activeUsers).forEach(uid => {
            if (analytics.activeUsers[uid] < thirtyMinutesAgo) {
                delete analytics.activeUsers[uid];
            }
        });

        // Calculate average time spent
        let totalTimeSpent = 0;
        let userCount = 0;
        Object.values(analytics.userSessions).forEach(session => {
            if (session.totalTimeSpent > 0) {
                totalTimeSpent += session.totalTimeSpent;
                userCount++;
            }
        });
        const avgTimeSpent = userCount > 0 ? totalTimeSpent / userCount : 0;

        return {
            totalVisitors: analytics.totalVisitors.length,
            activeUsers: Object.keys(analytics.activeUsers).length,
            pageViews: analytics.pageViews,
            avgTimeSpent: Math.round(avgTimeSpent / 1000), // in seconds
            pageVisits: analytics.pageVisits,
            userSessions: analytics.userSessions
        };
    }
}

// Initialize tracking when page loads
document.addEventListener('DOMContentLoaded', () => {
    new AnalyticsTracker();
});</content>
<parameter name="filePath">c:\Users\DIGITAL AXIS\Documents\Cool Extras\DL_tech\analytics.js