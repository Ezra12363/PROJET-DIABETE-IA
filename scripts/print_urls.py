import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','backend_django.settings')
import django
django.setup()
from django.urls import get_resolver
resolver = get_resolver()

def walk(patterns, prefix=''):
    for p in patterns:
        try:
            pat = str(p.pattern)
        except Exception:
            pat = repr(p)
        name = getattr(p, 'name', None)
        print(prefix + pat, name)
        if hasattr(p, 'url_patterns'):
            walk(p.url_patterns, prefix + pat)

walk(resolver.url_patterns)
