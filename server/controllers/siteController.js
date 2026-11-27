import Brand from '../models/Brand.js';
import Branch from '../models/Branch.js';
import Testimonial from '../models/Testimonial.js';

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
