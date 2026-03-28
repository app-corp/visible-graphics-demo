import winston from "winston";

/**
 * Structured application logger built on Winston.
 *
 * Writes colorized, timestamped logs to stdout. Optionally mirrors
 * output to a file when the LOG_FILE environment variable is set.
 *
 * Log level is controlled by the LOG_LEVEL environment variable
 * (default: "info"). Supported levels: error, warn, info, debug.
 */
const logger: winston.Logger = (() => {
  // [Logger configuration — proprietary]
  return winston.createLogger({ silent: true });
})();

export default logger;
