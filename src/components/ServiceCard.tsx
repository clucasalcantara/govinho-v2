import { motion } from "framer-motion";
import { ExternalLink, Building2, Tag } from "lucide-react";
import type { ServiceResult } from "@shared/schema";

interface ServiceCardProps {
  service: ServiceResult;
  index: number;
}

export function ServiceCard({ service, index }: ServiceCardProps) {
  const url = service.url?.trim();
  const hasValidUrl =
    !!url &&
    !/undefined|null/i.test(url) &&
    (/^https?:\/\//i.test(url) || /^www\./i.test(url) || /^ba\.gov\.br/i.test(url));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="bg-white rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col h-full"
    >
      <div className="p-4 flex-1">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h4 className="font-heading font-semibold text-primary text-lg leading-tight">
            {service.nome || "Serviço sem nome"}
          </h4>
          {service.categoria && (
            <span className="shrink-0 px-2 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-medium flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {service.categoria}
            </span>
          )}
        </div>

        {service.orgao && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Building2 className="w-4 h-4" />
            <span>{service.orgao}</span>
          </div>
        )}

        <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
          {service.descricao || "Descrição indisponível."}
        </p>
      </div>

      <div className="p-4 bg-gray-50/50 border-t border-border mt-auto">
        {hasValidUrl ? (
          <a
            href={url!.startsWith("http") ? url! : `https://${url!}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors gap-2 shadow-sm"
          >
            Acessar Serviço
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <button
            disabled
            className="w-full px-4 py-2 bg-muted text-muted-foreground text-sm font-medium rounded-lg cursor-not-allowed flex items-center justify-center gap-2"
          >
            Link indisponível
          </button>
        )}
      </div>
    </motion.div>
  );
}
