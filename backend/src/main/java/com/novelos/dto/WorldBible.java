package com.novelos.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class WorldBible {
    private Core core;
    private List<Location> geography;
    private List<Organization> organizations;
    private List<KeyItem> key_items;
    private List<Character> characters;
    private String consistency_analysis;

    // Getters and Setters
    public Core getCore() {
        return core;
    }

    public void setCore(Core core) {
        this.core = core;
    }

    public List<Location> getGeography() {
        return geography;
    }

    public void setGeography(List<Location> geography) {
        this.geography = geography;
    }

    public List<Organization> getOrganizations() {
        return organizations;
    }

    public void setOrganizations(List<Organization> organizations) {
        this.organizations = organizations;
    }

    public List<KeyItem> getKey_items() {
        return key_items;
    }

    public void setKey_items(List<KeyItem> key_items) {
        this.key_items = key_items;
    }

    public List<Character> getCharacters() {
        return characters;
    }

    public void setCharacters(List<Character> characters) {
        this.characters = characters;
    }

    public String getConsistency_analysis() {
        return consistency_analysis;
    }

    public void setConsistency_analysis(String consistency_analysis) {
        this.consistency_analysis = consistency_analysis;
    }

    // Nested Classes
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Core {
        private String title;
        private String theme;
        private String logline;
        private List<String> world_rules;
        private List<String> power_hierarchy;
        private String currency;

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getTheme() {
            return theme;
        }

        public void setTheme(String theme) {
            this.theme = theme;
        }

        public String getLogline() {
            return logline;
        }

        public void setLogline(String logline) {
            this.logline = logline;
        }

        public List<String> getWorld_rules() {
            return world_rules;
        }

        public void setWorld_rules(List<String> world_rules) {
            this.world_rules = world_rules;
        }

        public List<String> getPower_hierarchy() {
            return power_hierarchy;
        }

        public void setPower_hierarchy(List<String> power_hierarchy) {
            this.power_hierarchy = power_hierarchy;
        }

        public String getCurrency() {
            return currency;
        }

        public void setCurrency(String currency) {
            this.currency = currency;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Location {
        private String id;
        private String name;
        private String type;
        private String desc;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getDesc() {
            return desc;
        }

        public void setDesc(String desc) {
            this.desc = desc;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Organization {
        private String id;
        private String name;
        private String type;
        private String allegiance;
        private String desc;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getAllegiance() {
            return allegiance;
        }

        public void setAllegiance(String allegiance) {
            this.allegiance = allegiance;
        }

        public String getDesc() {
            return desc;
        }

        public void setDesc(String desc) {
            this.desc = desc;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class KeyItem {
        private String id;
        private String name;
        private String type;
        private String owner_id;
        private String function;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getOwner_id() {
            return owner_id;
        }

        public void setOwner_id(String owner_id) {
            this.owner_id = owner_id;
        }

        public String getFunction() {
            return function;
        }

        public void setFunction(String function) {
            this.function = function;
        }
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Character {
        private String id;
        private String name;
        private String role;
        private String avatar_keywords;
        private String archetype;
        private List<String> personality_tags;
        private List<String> skills;
        private String background;
        private String goal;
        private List<Object> relationships;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getAvatar_keywords() {
            return avatar_keywords;
        }

        public void setAvatar_keywords(String avatar_keywords) {
            this.avatar_keywords = avatar_keywords;
        }

        public String getArchetype() {
            return archetype;
        }

        public void setArchetype(String archetype) {
            this.archetype = archetype;
        }

        public List<String> getPersonality_tags() {
            return personality_tags;
        }

        public void setPersonality_tags(List<String> personality_tags) {
            this.personality_tags = personality_tags;
        }

        public List<String> getSkills() {
            return skills;
        }

        public void setSkills(List<String> skills) {
            this.skills = skills;
        }

        public String getBackground() {
            return background;
        }

        public void setBackground(String background) {
            this.background = background;
        }

        public String getGoal() {
            return goal;
        }

        public void setGoal(String goal) {
            this.goal = goal;
        }

        public List<Object> getRelationships() {
            return relationships;
        }

        public void setRelationships(List<Object> relationships) {
            this.relationships = relationships;
        }
    }
}
