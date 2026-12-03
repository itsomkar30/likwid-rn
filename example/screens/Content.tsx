import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  GlassAvatar,
  GlassBadge,
  GlassCard,
  GlassCarousel,
  GlassCarouselItem,
  GlassDivider,
  GlassExtendedFloatingActionButton,
  GlassFilterChip,
  GlassFloatingActionButton,
  GlassIcon,
  GlassInputChip,
  GlassLargeFloatingActionButton,
  GlassListItem,
  GlassSmallFloatingActionButton,
} from '@itsomkar30/react-native-liquidglass';
import { ui } from './ui';

const SLIDES = ['Aurora', 'Ocean', 'Forest', 'Sunset'];

export function ContentScreen() {
  const [filters, setFilters] = useState<Record<string, boolean>>({ Photos: true, Videos: false });
  const [tags, setTags] = useState(['Design', 'Android', 'Glass']);

  return (
    <View style={{ gap: 16 }}>
      <GlassCarousel>
        {SLIDES.map((s) => (
          <GlassCarouselItem key={s} style={{ width: 220, height: 130, padding: 16, justifyContent: 'flex-end' }}>
            <Text style={ui.heading}>{s}</Text>
            <Text style={ui.caption}>Swipe sideways</Text>
          </GlassCarouselItem>
        ))}
      </GlassCarousel>

      <View style={ui.screen}>
        <GlassCard style={{ paddingVertical: 4, paddingHorizontal: 0 }}>
          <GlassListItem
            leadingContent={<GlassAvatar size={44}><Text style={ui.heading}>A</Text></GlassAvatar>}
            overlineContent="TEAM"
            headlineContent="Ada Lovelace"
            supportingContent="Online · 2 new messages"
            trailingContent={<GlassBadge value={2} />}
          />
          <GlassDivider style={{ marginHorizontal: 16 }} />
          <GlassListItem
            leadingContent={<GlassAvatar size={44}><Text style={ui.heading}>G</Text></GlassAvatar>}
            headlineContent="Grace Hopper"
            supportingContent="Last seen yesterday"
            trailingContent={<GlassIcon name="forward" size={20} />}
          />
        </GlassCard>

        <View style={ui.row}>
          {Object.keys(filters).map((f) => (
            <GlassFilterChip key={f} label={f} selected={filters[f]} onPress={() => setFilters((s) => ({ ...s, [f]: !s[f] }))} />
          ))}
          {tags.map((t) => (
            <GlassInputChip key={t} label={t} onDismiss={() => setTags((x) => x.filter((v) => v !== t))} />
          ))}
        </View>

        <View style={[ui.row, { alignItems: 'flex-end' }]}>
          <GlassSmallFloatingActionButton accessibilityLabel="Small">
            <GlassIcon name="add" size={20} />
          </GlassSmallFloatingActionButton>
          <GlassFloatingActionButton accessibilityLabel="Add">
            <GlassIcon name="add" size={24} />
          </GlassFloatingActionButton>
          <GlassLargeFloatingActionButton accessibilityLabel="Large">
            <GlassIcon name="favorite" size={36} />
          </GlassLargeFloatingActionButton>
        </View>
        <View style={ui.row}>
          <GlassExtendedFloatingActionButton text="Compose" icon={<GlassIcon name="add" size={22} />} />
        </View>
      </View>
    </View>
  );
}
