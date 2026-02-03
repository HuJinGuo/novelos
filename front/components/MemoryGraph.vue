<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import * as d3 from 'd3';

const svgRef = ref<SVGSVGElement | null>(null);
let simulation: d3.Simulation<d3.SimulationNodeDatum, undefined> | null = null;

onMounted(() => {
    if (!svgRef.value) return;

    const width = svgRef.value.clientWidth;
    const height = svgRef.value.clientHeight;
    
    // Clear previous
    d3.select(svgRef.value).selectAll("*").remove();

    const svg = d3.select(svgRef.value)
      .attr("viewBox", [0, 0, width, height]);

    // Mock Data - Translated
    const nodes = [
      { id: "沈默", group: 1, img: "https://picsum.photos/seed/shenmo/50" },
      { id: "林语", group: 2, img: "https://picsum.photos/seed/linyu/50" },
      { id: "老乔", group: 2, img: "https://picsum.photos/seed/oldjoe/50" },
      { id: "第13区", group: 3, icon: "apartment" },
      { id: "零号", group: 4, label: "?" }
    ];

    const links = [
      { source: "沈默", target: "林语", value: 1 },
      { source: "沈默", target: "老乔", value: 2 },
      { source: "沈默", target: "第13区", value: 3 },
      { source: "沈默", target: "零号", value: 1, dashed: true },
    ];

    simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    // Links
    const link = svg.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", "#6366F1")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", (d) => Math.sqrt(d.value) * 2)
      .attr("stroke-dasharray", (d: any) => d.dashed ? "5,5" : null);

    // Nodes
    const drag = d3.drag<SVGGElement, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);

    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(drag);

    // Node Circles/Images
    node.each(function(d: any) {
        const g = d3.select(this);
        
        // Glow effect
        g.append("circle")
            .attr("r", 25)
            .attr("fill", "none")
            .attr("stroke", d.group === 1 ? "#6366F1" : "#2a283e")
            .attr("stroke-width", 2)
            .attr("class", d.group === 1 ? "animate-pulse" : "");

        // Content
        if (d.img) {
            g.append("clipPath")
                .attr("id", "clip-" + d.id)
                .append("circle")
                .attr("r", 20);
            
            g.append("image")
                .attr("xlink:href", d.img)
                .attr("x", -20)
                .attr("y", -20)
                .attr("width", 40)
                .attr("height", 40)
                .attr("clip-path", "url(#clip-" + d.id + ")");
        } else if (d.icon) {
             g.append("circle").attr("r", 20).attr("fill", "#1a1926");
             g.append("text")
                .attr("dy", 10) // Adjusted for Material Symbols centering
                .attr("text-anchor", "middle")
                .attr("fill", "#06b6d4")
                .style("font-family", "Material Symbols Outlined") 
                .style("font-size", "24px")
                .text("apartment"); 
        } else {
             g.append("circle").attr("r", 20).attr("fill", "#1a1926");
             g.append("text")
                .attr("dy", 5)
                .attr("text-anchor", "middle")
                .attr("fill", "#9492a8")
                .text("?");
        }
        
        // Labels
        g.append("text")
            .attr("dy", 40)
            .attr("text-anchor", "middle")
            .text(d.id)
            .attr("fill", "#9492a8")
            .style("font-size", "12px")
            .style("font-family", "sans-serif");
    });

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation?.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation?.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
});

onUnmounted(() => {
    if (simulation) simulation.stop();
});
</script>

<template>
    <svg ref="svgRef" class="w-full h-full"></svg>
</template>
