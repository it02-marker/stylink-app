import { metric } from '@vercel/functions';
import Brand from '../models/Brand.js';
import Branch from '../models/Branch.js';
import SiteSettings from '../models/SiteSettings.js';
import Testimonial from '../models/Testimonial.js';
import { initialSiteSettings } from '../seed/data/siteSettings.js';

export const getSiteSettings = async (_req, res) => {
  const startedAt = performance.now();
  try {
    let settings = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: initialSiteSettings },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    if (!settings) {
      throw new Error('Site settings could not be loaded from the database');
    }

    metric('site.settings.read', 1, { outcome: 'success' });
    return res.json({
      contactInfo: {
        primaryPhone: settings.primaryPhone,
        primaryTel: settings.primaryTel,
        whatsappUrl: settings.whatsappUrl,
        youtubeUrl: settings.youtubeUrl,
      },
      socialLinks: (settings.socialLinks || [])
        .filter((link) => link.isActive !== false)
        .sort((a, b) => a.order - b.order),
    });
  } catch (error) {
    metric('site.settings.read', 1, { outcome: 'error' });
    throw error;
  } finally {
    metric('site.settings.duration_ms', performance.now() - startedAt);
  }
};

export const getBrands = async (req, res) => {
  res.json(await Brand.find({ showInMarquee: { $ne: false } }).sort({ name: 1 }));
};

export const getBranches = async (req, res) => {
  const branches = await Branch.find({ isActive: true });
  res.json(
    branches.map((b) => ({
      _id: b._id,
      slug: b.slug,
      name: b.name,
      addressLines: b.address.lines,
      address: b.address,
      phone: b.phone,
      telLink: b.telLink,
    }))
  );
};

export const getTestimonials = async (req, res) => {
  res.json(await Testimonial.find({ isApproved: true }));
};
