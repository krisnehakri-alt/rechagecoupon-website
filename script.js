// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');

if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Modal Logic
const modal = document.getElementById('couponModal');
const modalCodeOutput = document.getElementById('modalCodeOutput');
const copyBtn = document.getElementById('copyBtn');

function openModal(code) {
    if(modal && modalCodeOutput) {
        modalCodeOutput.innerText = code;
        modal.classList.add('active');
        if(copyBtn) {
            copyBtn.innerText = 'Copy Code';
            copyBtn.classList.remove('btn-accent');
            copyBtn.classList.add('btn-primary');
        }
    }
}

function closeModal() {
    if(modal) {
        modal.classList.remove('active');
    }
}

function copyCode() {
    if(modalCodeOutput && copyBtn) {
        const code = modalCodeOutput.innerText;
        navigator.clipboard.writeText(code).then(() => {
            copyBtn.innerText = 'Copied!';
            copyBtn.classList.remove('btn-primary');
            copyBtn.classList.add('btn-accent');
        });
    }
}

// Close modal on click outside
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Render Offers Logic (For offers.html)
function renderOffers(offers) {
    const container = document.getElementById('offersContainer');
    if (!container) return;

    container.innerHTML = '';
    
    if (offers.length === defaultOffersData.length && offers.length === 0) {
       container.innerHTML = '<p>No offers data available.</p>';
       return;
    }

    if (offers.length === 0) {
        container.innerHTML = '<p>No offers found matching your criteria.</p>';
        return;
    }

    offers.forEach(offer => {
        const card = document.createElement('div');
        card.className = 'card coupon-card';
        const imgHtml = offer.image
            ? `<img src="${offer.image}" alt="${offer.title}" style="width: calc(100% + 48px); margin: -24px -24px 16px; display: block; height: 140px; object-fit: cover;">`
            : '';
        card.style.overflow = 'hidden';
        card.innerHTML = `
            ${imgHtml}
            <div class="discount-badge">${offer.discount}</div>
            <div class="coupon-info">
                <h3 class="coupon-title">${offer.title}</h3>
                <p class="coupon-desc">${offer.description}</p>
            </div>
            <div class="coupon-footer">
                <div class="coupon-stats">Provider: <strong>${offer.provider}</strong> | Valid till: ${offer.validTill}</div>
                <button class="reveal-btn" onclick="openModal('${offer.code}')">SHOW CODE</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Mock Database handling
const defaultOffersData = typeof offersData !== 'undefined' ? offersData : [];

// Initialize Offers Page
function initOffersPage() {
    const filters = document.querySelectorAll('.filter-checkbox');
    if (filters.length > 0) {
        
        // Parse URL params for initial load (e.g. ?brand=Jio)
        const urlParams = new URLSearchParams(window.location.search);
        const urlBrand = urlParams.get('brand');
        
        if (urlBrand) {
            filters.forEach(cb => {
                if(cb.value.toLowerCase() === urlBrand.toLowerCase()) {
                    cb.checked = true;
                }
            });
        }

        const applyFilters = () => {
            const checkedProviders = Array.from(document.querySelectorAll('input[name="provider"]:checked')).map(cb => cb.value);
            const checkedTypes = Array.from(document.querySelectorAll('input[name="type"]:checked')).map(cb => cb.value);

            let filtered = defaultOffersData.filter(offer => {
                const matchProvider = checkedProviders.length === 0 || checkedProviders.includes(offer.provider);
                const matchType = checkedTypes.length === 0 || checkedTypes.includes(offer.type);
                return matchProvider && matchType;
            });
            renderOffers(filtered);
        };

        filters.forEach(cb => cb.addEventListener('change', applyFilters));
        applyFilters(); 
    }
}

// Blog Search Logic
function initBlogSearch() {
    const searchInput = document.getElementById('blogSearchInput');
    const searchBtn = document.getElementById('blogSearchBtn');
    const noResultsMsg = document.getElementById('noResultsMsg');
    const blogCards = document.querySelectorAll('.blog-card');

    if (!searchInput || !blogCards.length) return;

    const filterPosts = () => {
        const query = searchInput.value.toLowerCase().trim();
        let matchCount = 0;

        blogCards.forEach(card => {
            const title = card.querySelector('h2').innerText.toLowerCase();
            const desc = card.querySelector('p').innerText.toLowerCase();
            const category = card.querySelector('div').innerText.toLowerCase();
            
            if (title.includes(query) || desc.includes(query) || category.includes(query)) {
                card.classList.remove('hidden');
                matchCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        // Toggle No Results Message
        if (noResultsMsg) {
            noResultsMsg.style.display = matchCount === 0 ? 'block' : 'none';
        }
    };

    searchInput.addEventListener('input', filterPosts);
    if (searchBtn) {
        searchBtn.addEventListener('click', filterPosts);
    }
    
    // Handle URL search param if any
    const urlParams = new URLSearchParams(window.location.search);
    const urlQuery = urlParams.get('search');
    if (urlQuery) {
        searchInput.value = urlQuery;
        filterPosts();
    }
}

// Hero Search Logic
function initHeroSearch() {
    const searchInput = document.getElementById('heroSearchInput');
    const searchBtn = document.getElementById('heroSearchBtn');

    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        if (!query) return;

        // Keyword redirects
        const operators = ['jio', 'airtel', 'vi', 'bsnl'];
        const matchedOp = operators.find(op => query.includes(op));

        if (matchedOp) {
            window.location.href = `offers.html?brand=${matchedOp.charAt(0).toUpperCase() + matchedOp.slice(1)}`;
        } else {
            // General search redirects to blog
            window.location.href = `blog.html?search=${encodeURIComponent(query)}`;
        }
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
}

// Run init based on page
document.addEventListener('DOMContentLoaded', () => {
    initOffersPage();
    initBlogSearch();
    initHeroSearch();
});
