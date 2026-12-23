
import Link from "next/link";
import {
  Music2,
  Mail,
  Heart,
} from "lucide-react";
import {
    FaInstagram,
    FaFacebookF,
    FaYoutube,
  } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0b0b0b]">
      <div className="mx-auto max-w-[1200px] px-5 py-12 md:px-0">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-white"
            >
              WEDDING
              <span className="text-[#D9B76C]">BEATS</span>
              <Music2 size={21} className="text-[#D9B76C]" />
            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-400">
              Discover the perfect music for every wedding story.
              Find beautiful songs for traditional weddings,
              cinematic films, reels, and pre-wedding videos.
            </p>

            <div className="mt-5 flex items-center gap-4">
              <Link
                href="https://www.instagram.com/"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 transition-colors hover:text-[#D9B76C]"
              >
                <FaInstagram size={20} />
              </Link>

              <Link
                href="https://www.facebook.com/"
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 transition-colors hover:text-[#D9B76C]"
              >
                <FaFacebookF size={20} />
              </Link>

              <Link
                href="https://www.youtube.com/"
                aria-label="YouTube"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 transition-colors hover:text-[#D9B76C]"
              >
                <FaYoutube size={20} />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/" className="transition-colors hover:text-[#D9B76C]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/categories" className="transition-colors hover:text-[#D9B76C]">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition-colors hover:text-[#D9B76C]">
                  Explore Music
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#D9B76C]">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              Music Categories
            </h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/categories/traditional-video" className="transition-colors hover:text-[#D9B76C]">
                  Traditional Video
                </Link>
              </li>
              <li>
                <Link href="/categories/cinematic-video" className="transition-colors hover:text-[#D9B76C]">
                  Cinematic Video
                </Link>
              </li>
              <li>
                <Link href="/categories/wedding-content-creator" className="transition-colors hover:text-[#D9B76C]">
                  Wedding Content Creator
                </Link>
              </li>
              <li>
                <Link href="/categories/pre-wedding" className="transition-colors hover:text-[#D9B76C]">
                  Pre-Wedding
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              Get In Touch
            </h3>

            <p className="mb-4 text-sm leading-6 text-gray-400">
              Have questions or suggestions? We would love to hear from you.
            </p>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D9B76C] transition-colors hover:text-white"
            >
              <Mail size={17} />
              Contact Us
            </Link>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
          © 2026 WEDDINGBEATS. All rights reserved.
          </p>

          <p className="flex items-center gap-1 text-xs text-gray-500">
            Made with <Heart size={13} className="fill-[#D9B76C] text-[#D9B76C]" /> for wedding creators.
          </p>
        </div>

      </div>
    </footer>
  );
}
