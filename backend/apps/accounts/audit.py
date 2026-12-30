from .models import AuditLog


def log_audit(request, action, entity_type, entity_id="", previous=None, new=None, success=True, detail=""):
    actor = getattr(request, "user", None)
    if not getattr(actor, "is_authenticated", False):
        actor = None
    AuditLog.objects.create(
        actor=actor,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        previous_values=previous or {},
        new_values=new or {},
        ip_address=getattr(request, "META", {}).get("REMOTE_ADDR"),
        success=success,
        detail=detail[:5000],
    )
