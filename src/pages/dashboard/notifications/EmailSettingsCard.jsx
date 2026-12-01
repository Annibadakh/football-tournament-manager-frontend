import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import SectionLoader from "@/components/ui/SectionLoader";
import Switch from "@/components/ui/Switch";
import { EMAIL_SETTINGS } from "@/constants/notification.constants";
import {
  getNotificationSettings,
  updateNotificationSettings,
} from "@/services/notification.service";

// Optional email groups; each switch saves on its own
const EmailSettingsCard = () => {
  const [settings, setSettings] = useState(null);
  const [savingName, setSavingName] = useState(null);

  useEffect(() => {
    let isActive = true;
    getNotificationSettings().then((res) => isActive && res.ok && setSettings(res.data));
    return () => {
      isActive = false;
    };
  }, []);

  const handleChange = async (name, checked) => {
    setSavingName(name);
    setSettings((current) => ({ ...current, [name]: checked }));
    const res = await updateNotificationSettings({ [name]: checked });
    setSavingName(null);
    // Put the switch back if saving failed (the error is already shown)
    setSettings((current) => (res.ok ? res.data : { ...current, [name]: !checked }));
  };

  return (
    <Card
      title="Email me about"
      subtitle="Everything also appears here in the app. Sign-in codes and invitations are always emailed."
    >
      {settings ? (
        <div className="flex flex-col gap-5">
          {EMAIL_SETTINGS.map((setting) => (
            <Switch
              key={setting.name}
              name={setting.name}
              label={setting.label}
              description={setting.description}
              checked={settings[setting.name]}
              onChange={handleChange}
              disabled={savingName === setting.name}
            />
          ))}
        </div>
      ) : (
        <SectionLoader className="min-h-40" label="Loading email settings" />
      )}
    </Card>
  );
};

export default EmailSettingsCard;
