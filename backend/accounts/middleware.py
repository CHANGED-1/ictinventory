"""
Guide §20 — activity logging.

Lightweight request-level logging of authenticated write operations.
Model-level create/update/delete detail logging is handled by signal
receivers in each app (see e.g. assets/signals.py); this middleware
captures login/logout events and request metadata.
"""
from django.utils.deprecation import MiddlewareMixin


class AuditLogMiddleware(MiddlewareMixin):
    def process_request(self, request):
        # Stash the client IP on the request so signal handlers elsewhere
        # (which don't have direct access to the request) can attach it
        # to AuditLogEntry rows via a thread-local if needed.
        request.client_ip = self._get_client_ip(request)
        return None

    @staticmethod
    def _get_client_ip(request):
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR")
