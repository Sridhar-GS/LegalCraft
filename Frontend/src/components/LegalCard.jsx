import { Scale, Users, BookOpen, Globe, FileText } from "lucide-react";

export function LegalMetadataCard({ tags }) {
    if (!tags) return null;

    // Map extracted tags to display items
    const items = [
        { label: "Case Details", value: tags.case_details, icon: Scale },
        { label: "Parties", value: tags.parties, icon: Users },
        { label: "Legal Citations", value: tags.citations, icon: BookOpen },
        { label: "Governing Law", value: tags.governing_law, icon: Globe },
    ].filter(item => {
        if (Array.isArray(item.value)) return item.value && item.value.length > 0;
        return !!item.value;
    });

    if (items.length === 0) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-bottom-2 duration-500 mb-8">
            {items.map((item, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <item.icon className="w-16 h-16 text-brand-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3 text-brand-600">
                            <div className="p-1.5 bg-brand-50 rounded-lg">
                                <item.icon className="w-4 h-4" />
                            </div>
                            <h4 className="text-xs font-bold uppercase tracking-wider">{item.label}</h4>
                        </div>
                        {Array.isArray(item.value) ? (
                            <ul className="space-y-2">
                                {item.value.map((v, i) => (
                                    <li key={i} className="text-sm font-medium text-slate-800 flex items-start gap-2">
                                        <span className="mt-1.5 w-1 h-1 rounded-full bg-brand-400 shrink-0" />
                                        <span>{v}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm font-medium text-slate-900 leading-relaxed">{item.value}</p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
