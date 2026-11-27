import mongoose from 'mongoose';

const socialLinkSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true, match: /^https?:\/\/\S+$/i },
    icon: { type: String, required: true, trim: true },
    hoverClass: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global', enum: ['global'] },
    primaryPhone: { type: String, required: true, trim: true },
    primaryTel: { type: String, required: true, trim: true, match: /^tel:[+0-9(). -]+$/i },
    whatsappUrl: { type: String, required: true, trim: true, match: /^https?:\/\/\S+$/i },
    youtubeUrl: { type: String, required: true, trim: true, match: /^https?:\/\/\S+$/i },
    socialLinks: { type: [socialLinkSchema], default: [] },
  },
  { collection: 'site_settings', timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
