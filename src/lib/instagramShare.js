// Instagram sharing integration
import { dbService } from './supabaseClient.js';

// Instagram sharing configuration
const INSTAGRAM_CONFIG = {
  appId: import.meta.env.VITE_INSTAGRAM_APP_ID || 'demo-app-id',
  redirectUri: import.meta.env.VITE_INSTAGRAM_REDIRECT_URI || window.location.origin,
  scope: 'user_profile,user_media'
};

// Instagram sharing service
export class InstagramShareService {
  constructor() {
    this.isConfigured = INSTAGRAM_CONFIG.appId !== 'demo-app-id';
  }

  // Generate Instagram sharing URL
  async generateShareUrl(article) {
    const shareData = {
      title: article.title,
      description: article.description || "",
      image: article.urlToImage || article.image || "/placeholder.jpg",
      url: article.originalUrl || article.url,
      source: article.source?.name || article.source_name || "NewsSense"
    };

    if (this.isConfigured) {
      // Use Instagram Graph API for authenticated sharing
      return this.createInstagramPost(shareData);
    } else {
      // Fallback to Instagram web sharing
      return this.createWebShareUrl(shareData);
    }
  }

  // Create Instagram post using Graph API
  async createInstagramPost(shareData) {
    try {
      // This would require Instagram Graph API integration
      // For demo purposes, we'll use the web sharing approach
      return this.createWebShareUrl(shareData);
    } catch (error) {
      console.error('Instagram API sharing failed:', error);
      return this.createWebShareUrl(shareData);
    }
  }

  // Create web-based Instagram sharing URL
  createWebShareUrl(shareData) {
    const sourceTag = shareData.source.replace(/\s+/g, '');
    const shareText = `${shareData.title}\n\n${shareData.description}\n\nRead more: ${shareData.url}\n\n#News #${sourceTag}`;
    
    return {
      type: 'copy',
      text: shareText,
      instructions: 'Text copied! Open Instagram and paste it in your story or post.',
      webUrl: 'https://www.instagram.com/'
    };
  }

  // Share article on Instagram
  async shareArticle(article, userId = null) {
    try {
      const shareResult = await this.generateShareUrl(article);

      // Track sharing interaction
      if (userId) {
        await dbService.addInteraction(userId, article.url, 'share');
      }

      if (shareResult.type === 'copy') {
        // Copy to clipboard
        await navigator.clipboard.writeText(shareResult.text);

        // Open Instagram in new tab
        window.open(shareResult.webUrl, '_blank');

        return {
          success: true,
          message: shareResult.instructions,
          type: 'copy'
        };
      } else {
        // Direct API sharing
        window.open(shareResult.url, '_blank', 'width=600,height=400');

        return {
          success: true,
          message: 'Shared to Instagram successfully!',
          type: 'api'
        };
      }
    } catch (error) {
      console.error('Instagram sharing error:', error);
      return {
        success: false,
        message: 'Failed to share on Instagram. Please try again.',
        error: error.message
      };
    }
  }

  // Check if Instagram sharing is available
  isAvailable() {
    return !!(navigator.clipboard && navigator.clipboard.writeText);
  }
}

// Create singleton instance
export const instagramShare = new InstagramShareService();

// Enhanced social sharing service
export class SocialShareService {
  constructor() {
    this.platforms = {
      instagram: instagramShare,
      facebook: this.createFacebookShare,
      twitter: this.createTwitterShare,
      linkedin: this.createLinkedInShare,
      reddit: this.createRedditShare,
      whatsapp: this.createWhatsAppShare
    };
  }

  // Facebook sharing
  createFacebookShare(article) {
    const url = encodeURIComponent(article.originalUrl || article.url);
    return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  }

  // Twitter sharing (fixed null source issue)
  createTwitterShare(article) {
  const url = encodeURIComponent(article.originalUrl || article.url);
  const sourceName = article.source?.name || article.source_name || "NewsSense";
  const text = encodeURIComponent(`${article.title} via @${sourceName.replace(/\s+/g, '')}`);
  return `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
}


  // LinkedIn sharing
  createLinkedInShare(article) {
    const url = encodeURIComponent(article.originalUrl || article.url);
    const title = encodeURIComponent(article.title);
    const summary = encodeURIComponent(article.description);
    return `https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}&summary=${summary}`;
  }

  // Reddit sharing
  createRedditShare(article) {
    const url = encodeURIComponent(article.originalUrl || article.url);
    const title = encodeURIComponent(article.title);
    return `https://reddit.com/submit?url=${url}&title=${title}`;
  }

  // WhatsApp sharing
  createWhatsAppShare(article) {
    const text = encodeURIComponent(`${article.title}\n\n${article.description}\n\nRead more: ${article.originalUrl || article.url}`);
    return `https://wa.me/?text=${text}`;
  }

  // Share article on specified platform
  async shareArticle(platform, article, userId = null) {
    try {
      if (platform === 'instagram') {
        return await instagramShare.shareArticle(article, userId);
      }

      const shareUrl = this.platforms[platform]?.(article);
      if (!shareUrl) throw new Error(`Unsupported platform: ${platform}`);

      // Open sharing window
      window.open(shareUrl, '_blank', 'width=600,height=400');

      // Track sharing interaction
      if (userId) {
        await dbService.addInteraction(userId, article.url, 'share');
      }

      return {
        success: true,
        message: `Shared to ${platform} successfully!`,
        platform
      };
    } catch (error) {
      console.error(`${platform} sharing error:`, error);
      return {
        success: false,
        message: `Failed to share on ${platform}. Please try again.`,
        error: error.message
      };
    }
  }

  // Get all available platforms
  getAvailablePlatforms() {
    return [
      { id: 'instagram', name: 'Instagram', available: instagramShare.isAvailable() },
      { id: 'facebook', name: 'Facebook',  available: true },
      { id: 'twitter', name: 'Twitter',  available: true },
      { id: 'linkedin', name: 'LinkedIn',  available: true },
      { id: 'reddit', name: 'Reddit',  available: true },
      { id: 'whatsapp', name: 'WhatsApp',  available: true }
    ];
  }
}

// Create singleton instance
export const socialShare = new SocialShareService();
