/**
 * Shipping carrier integration tools — UPS, FedEx, and LTL freight.
 *
 * Both UPS and FedEx integrations use OAuth 2.0 client-credentials tokens
 * with automatic caching and renewal (tokens expire after ~4 hours).
 *
 * Required environment variables:
 *   UPS:   UPS_CLIENT_ID, UPS_CLIENT_SECRET
 *   FedEx: FEDEX_API_KEY, FEDEX_SECRET_KEY, FEDEX_ACCOUNT_NUMBER
 */
import logger from '../core/logger';
import type { ShipmentRequest } from '../utils/validation';

// ─── Shared types ─────────────────────────────────────────────────────────────

export interface UPSShipmentResult {
  trackingNumber: string;
  totalCharges: number;
  /** Base64-encoded GIF label image, if available */
  labelGraphicImage?: string;
}

export interface FedExShipmentResult {
  trackingNumber: string;
  labelUrl: string;
}

export interface TrackingResult {
  trackingNumber: string;
  /** Human-readable delivery status (e.g. "In Transit", "Delivered") */
  status: string;
  /** ISO 8601 date or null when not yet available */
  estimatedDelivery?: string;
  /** Latest scan event: "{date} {time}: {description}" */
  lastUpdate?: string;
}

// ─── UPS ──────────────────────────────────────────────────────────────────────

/**
 * Creates a UPS Small Package shipment and returns the tracking number,
 * total charges, and shipping label.
 *
 * Automatically selects between UPS Ground (service code "03") and
 * UPS 2nd Day Air (service code "02") based on `shipment.serviceLevel`.
 *
 * @param shipment - Validated ShipmentRequest
 */
export async function createUPSShipment(
  shipment: ShipmentRequest
): Promise<UPSShipmentResult> {
  // [Implementation — proprietary]
  void logger;
  void shipment;
  throw new Error('createUPSShipment: not available in demo build');
}

/**
 * Retrieves the current status of a UPS shipment by tracking number.
 *
 * @param trackingNumber - UPS tracking number (1Z…)
 */
export async function trackUPSShipment(
  trackingNumber: string
): Promise<TrackingResult> {
  // [Implementation — proprietary]
  void trackingNumber;
  throw new Error('trackUPSShipment: not available in demo build');
}

// ─── FedEx ────────────────────────────────────────────────────────────────────

/**
 * Creates a FedEx shipment and returns the tracking number and label URL.
 *
 * Selects between FEDEX_GROUND and FEDEX_EXPRESS_SAVER based on
 * `shipment.serviceLevel`.
 *
 * @param shipment - Validated ShipmentRequest
 */
export async function createFedExShipment(
  shipment: ShipmentRequest
): Promise<FedExShipmentResult> {
  // [Implementation — proprietary]
  void shipment;
  throw new Error('createFedExShipment: not available in demo build');
}

/**
 * Retrieves the current tracking status of a FedEx shipment.
 *
 * @param trackingNumber - FedEx tracking number
 */
export async function trackFedExShipment(
  trackingNumber: string
): Promise<TrackingResult> {
  // [Implementation — proprietary]
  void trackingNumber;
  throw new Error('trackFedExShipment: not available in demo build');
}
