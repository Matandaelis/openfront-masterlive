import { list } from "@keystone-6/core";
import {
  integer,
  json,
  select,
  text,
  timestamp,
  relationship,
} from "@keystone-6/core/fields";
import { permissions } from "../access";
import { trackingFields } from "./trackingFields";

export const LiveStream = list({
  access: {
    operation: {
      query: () => true,
      create: permissions.canAccessDashboard,
      update: permissions.canAccessDashboard,
      delete: permissions.canAccessDashboard,
    },
  },
  fields: {
    title: text({
      validation: { isRequired: true },
    }),
    description: text(),
    status: select({
      type: "enum",
      options: [
        { label: "Scheduled", value: "scheduled" },
        { label: "Live", value: "live" },
        { label: "Ended", value: "ended" },
      ],
      defaultValue: "scheduled",
      validation: { isRequired: true },
    }),
    channelName: text({
      validation: { isRequired: true },
      isIndexed: "unique",
    }),
    host: relationship({
      ref: "User",
    }),
    products: relationship({
      ref: "Product",
      many: true,
    }),
    pinnedProduct: relationship({
      ref: "Product",
    }),
    scheduledAt: timestamp(),
    startedAt: timestamp(),
    endedAt: timestamp(),
    coverImage: text(),
    viewerCount: integer({
      defaultValue: 0,
    }),
    likes: integer({
      defaultValue: 0,
    }),
    metadata: json(),
    ...trackingFields,
  },
  ui: {
    labelField: "title",
  },
});
