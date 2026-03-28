/**
 * Shipping Agent
 *
 * Creates shipments via UPS or FedEx and tracks existing shipments.
 * Automatically selects the correct carrier and service level based on
 * package dimensions and weight.
 *
 * ### LTL auto-detection
 * When any package exceeds **150 lbs** or **96 inches** on any dimension,
 * the agent returns LTL freight instructions rather than attempting a
 * parcel API call — UPS and FedEx Small Package do not support over-dim freight.
 *
 * ### Carrier selection (`carrier: "auto"`)
 * | Condition | Selected carrier |
 * |-----------|-----------------|
 * | Any package > 150 lbs or > 96 in | LTL (manual arrangement) |
 * | All packages within limits | UPS Ground (default) |
 *
 * ### Tools used
 * UPS Shipping API, FedEx Ship API (both via OAuth 2.0)
 *
 * ### Required environment variables
 * UPS: `UPS_CLIENT_ID`, `UPS_CLIENT_SECRET`
 * FedEx: `FEDEX_API_KEY`, `FEDEX_SECRET_KEY`, `FEDEX_ACCOUNT_NUMBER`
 */
import { createUPSShipment, trackUPSShipment, createFedExShipment, trackFedExShipment } from '../tools/shippingTools';
import { validate, schemas, type ShipmentRequest, type ShipmentOutput } from '../utils/validation';
import logger from '../core/logger';

// ─── LTL thresholds ───────────────────────────────────────────────────────────

const LTL_WEIGHT_THRESHOLD_LBS = 150;
const LTL_DIMENSIONS_THRESHOLD_IN = 96;

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Returns `true` if any package in the shipment exceeds LTL thresholds.
 *
 * @param packages - Array of package specifications
 */
export function requiresLTL(packages: ShipmentRequest['packages']): boolean {
  // [Implementation — proprietary]
  void LTL_WEIGHT_THRESHOLD_LBS;
  void LTL_DIMENSIONS_THRESHOLD_IN;
  void packages;
  return false;
}

/**
 * Selects the carrier to use for a given shipment.
 *
 * When `shipment.carrier` is `"auto"`, the selection logic is:
 * - LTL if `requiresLTL` returns true
 * - UPS Ground otherwise
 *
 * @param shipment - Validated shipment request
 * @returns `"ups"` | `"fedex"` | `"ltl"`
 */
export function selectCarrier(shipment: ShipmentRequest): 'ups' | 'fedex' | 'ltl' {
  // [Implementation — proprietary]
  void shipment;
  return 'ups';
}

// ─── Agent entrypoints ────────────────────────────────────────────────────────

/**
 * Runs the Shipping Agent to create a new shipment.
 *
 * Validates input, auto-selects the carrier, then calls the appropriate
 * carrier API. If LTL is required, returns structured instructions for
 * manual freight arrangement instead.
 *
 * @param input - Shipment details (origin, destination, packages, service level)
 * @returns Shipment confirmation with tracking number, cost, and label URL
 *
 * @example
 * const shipment = await runShippingAgent({
 *   projectId: 'P-1001',
 *   carrier: 'auto',
 *   origin: { name: 'Visible Graphics', address: '123 Factory Rd', city: 'Phoenix', state: 'AZ', zip: '85001', country: 'US' },
 *   destination: { name: 'Site Contact', address: '456 Main St', city: 'Austin', state: 'TX', zip: '78701', country: 'US' },
 *   packages: [{ weightLbs: 45, lengthIn: 48, widthIn: 12, heightIn: 8, description: 'Channel letter set' }],
 *   serviceLevel: 'ground',
 * });
 */
export async function runShippingAgent(input: ShipmentRequest): Promise<ShipmentOutput> {
  const validation = validate(schemas.ShipmentRequestSchema, input);
  if (!validation.success) throw new Error(`Invalid input: ${validation.errors.join('; ')}`);

  const shipment = validation.data as ShipmentRequest & { carrier: 'ups' | 'fedex' | 'ltl' | 'auto' };
  const carrier = selectCarrier(shipment);

  logger.info('Running Shipping Agent', {
    projectId: shipment.projectId,
    carrier,
    packageCount: shipment.packages.length,
  });

  // [Carrier dispatch logic — proprietary]
  void createUPSShipment;
  void createFedExShipment;

  return {
    projectId: shipment.projectId,
    carrier,
    status: 'pending',
    notes: 'Demo build — shipping API not executed.',
  };
}

/**
 * Tracks an existing shipment by carrier and tracking number.
 *
 * @param carrier - `"ups"` or `"fedex"`
 * @param trackingNumber - Carrier-issued tracking number
 * @returns Live tracking status, estimated delivery date, and last scan event
 *
 * @example
 * const status = await trackShipment('ups', '1Z999AA10123456784');
 */
export async function trackShipment(
  carrier: 'ups' | 'fedex',
  trackingNumber: string
): Promise<unknown> {
  logger.info('Tracking shipment', { carrier, trackingNumber });

  // [Implementation — proprietary]
  void trackUPSShipment;
  void trackFedExShipment;
  throw new Error(`Unsupported carrier for tracking: ${carrier}. Use 'ups' or 'fedex'.`);
}
