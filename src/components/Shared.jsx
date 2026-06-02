import React from "react";
import { motion } from "framer-motion";

export function PageHeader({ title, subtitle, action, accent }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        {accent && <div className="font-hand text-primary text-2xl leading-none mb-1">{accent}</div>}
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{title}</h1>
        {subtitle && <p className="text-muted-foreground mt-2 max-w-xl text-balance">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageContainer({ children, className = "" }) {
  return (
    <div className={`px-5 sm:px-8 lg:px-12 py-8 pb-24 md:pb-12 max-w-7xl mx-auto ${className}`}>
      {children}
    </div>
  );
}

export function Empty({ icon: Icon, title, desc, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="magic-card p-10 text-center flex flex-col items-center"
    >
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="font-display text-xl font-semibold mb-1">{title}</h3>
      {desc && <p className="text-muted-foreground max-w-sm mb-4">{desc}</p>}
      {action}
    </motion.div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-muted/60 rounded-2xl ${className}`} />;
}
